export const LISTING_PHOTOS_BUCKET = 'listing-photos';

export const isInlinePhoto = value => typeof value === 'string' && /^data:/i.test(value);

export function listingPhotoPath(sellerId, digest) {
  return `${sellerId}/${digest}`;
}

export async function uploadListingPhoto(storage, sellerId, bytes, contentType, digest) {
  const bucket = storage.from(LISTING_PHOTOS_BUCKET);
  const path = listingPhotoPath(sellerId, digest);
  const { error } = await bucket.upload(path, bytes, {
    contentType,
    cacheControl: '31536000',
    upsert: false
  });
  if (error && String(error.statusCode) !== '409' && error.error !== 'Duplicate') {
    throw error;
  }
  return bucket.getPublicUrl(path).data.publicUrl;
}

export async function storeListingPhotos(storage, sellerId, images) {
  return Promise.all(images.map(async image => {
    if (!isInlinePhoto(image)) return image;
    const blob = await (await fetch(image)).blob();
    if (!/^image\/(jpeg|png|webp|gif|avif)$/i.test(blob.type)) {
      throw new Error('Unsupported listing photo format.');
    }
    const bytes = await blob.arrayBuffer();
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const digest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    return uploadListingPhoto(storage, sellerId, bytes, blob.type, digest);
  }));
}
