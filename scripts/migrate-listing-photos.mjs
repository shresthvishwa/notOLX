import { createHash } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { isInlinePhoto, uploadListingPhoto } from '../src/lib/listingPhotos.js';

const projectUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const apply = process.argv.includes('--apply');
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (apply && !serviceKey) {
  throw new Error('Migration requires SUPABASE_SERVICE_ROLE_KEY in the server-side environment.');
}
const apiKey = serviceKey || process.env.VITE_SUPABASE_ANON_KEY;
if (!projectUrl || !apiKey) throw new Error('Set the Supabase URL and API key before running the preview.');

const client = createClient(projectUrl, apiKey, {
  auth: { persistSession: false, autoRefreshToken: false }
});
const reader = process.env.VITE_SUPABASE_ANON_KEY
  ? createClient(projectUrl, process.env.VITE_SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  })
  : client;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const pageSize = 100;
let cursor;
let migrated = 0;
let inlineListings = 0;
let inlinePhotos = 0;
let inlineBytes = 0;
let failures = 0;

for (;;) {
  let query = reader.from('listings').select('id').order('id').limit(pageSize);
  if (cursor) query = query.gt('id', cursor);
  const { data: page, error } = await query;
  if (error) throw error;
  if (!page.length) break;

  for (const { id } of page) {
    try {
      const { data: listing, error: readError } = await reader.from('listings')
        .select('seller_id,images').eq('id', id).maybeSingle();
      if (readError) throw new Error(`Could not read photos: ${readError.message}`);
      if (!listing?.images?.some(isInlinePhoto)) continue;
      inlineListings += 1;
      const embeddedPhotos = listing.images.filter(isInlinePhoto);
      inlinePhotos += embeddedPhotos.length;
      inlineBytes += embeddedPhotos.reduce((total, image) => total + Buffer.byteLength(image), 0);
      if (!apply) continue;

      const replacement = [];
      for (const image of listing.images) {
        if (!isInlinePhoto(image)) {
          replacement.push(image);
          continue;
        }
        const blob = await (await fetch(image)).blob();
        if (!/^image\/(jpeg|png|webp|gif|avif)$/i.test(blob.type)) {
          throw new Error('Unsupported inline photo format');
        }
        const bytes = Buffer.from(await blob.arrayBuffer());
        const digest = sha256(bytes);
        const url = await uploadListingPhoto(client.storage, listing.seller_id, bytes, blob.type, digest);
        const response = await fetch(url);
        if (!response.ok || sha256(Buffer.from(await response.arrayBuffer())) !== digest) {
          throw new Error('Uploaded photo could not be verified');
        }
        replacement.push(url);
      }

      const { data: replaced, error: updateError } = await client.rpc('migrate_listing_photos', {
        listing_id: id,
        previous_images: [sha256(JSON.stringify(listing.images))],
        replacement_images: replacement
      });
      if (updateError) throw new Error(`Could not replace photos: ${updateError.message}`);
      if (!replaced) throw new Error('Listing photos changed during migration. Rerun to retry.');
      migrated += 1;
    } catch (error) {
      console.error(`Listing ${id}: ${error.message}`);
      failures += 1;
    }
  }

  cursor = page.at(-1).id;
  if (page.length < pageSize) break;
}

console.log(`Inline-photo listings found: ${inlineListings}. Migrated: ${migrated}. Failed: ${failures}.`);
console.log(`Inline photos: ${inlinePhotos}. Embedded photo data: ${(inlineBytes / 1024 / 1024).toFixed(2)} MiB.`);
if (!apply) console.log('Preview only. Pass --apply to migrate.');
if (failures) process.exitCode = 1;
