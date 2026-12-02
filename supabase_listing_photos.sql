-- Apply before deploying the listing photo uploader.
BEGIN;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'listing-photos', 'listing-photos', true, 10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Students upload their own listing photos" ON storage.objects;
CREATE POLICY "Students upload their own listing photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'listing-photos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

-- Only the migration operator can replace an existing image array conditionally.
CREATE OR REPLACE FUNCTION public.migrate_listing_photos(
  listing_id uuid, previous_images text[], replacement_images text[]
)
RETURNS boolean
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  WITH changed AS (
    UPDATE public.listings
    SET images = replacement_images
    WHERE id = listing_id
      AND encode(sha256(convert_to(array_to_json(images)::text, 'UTF8')), 'hex') = previous_images[1]
    RETURNING id
  )
  SELECT EXISTS (SELECT 1 FROM changed);
$$;

REVOKE ALL ON FUNCTION public.migrate_listing_photos(uuid, text[], text[])
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.migrate_listing_photos(uuid, text[], text[])
  TO service_role;

COMMIT;
