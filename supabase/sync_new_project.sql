-- Brings the ufeukofmtxuusptarrsg project up to date with supabase/migrations.
-- Generated 2026-12-06. Safe to re-run: every step is idempotent.
BEGIN;

-- ===== 20260711173000_006_create_website_assets_bucket.sql =====
-- Public image bucket used by the Website Manager's image uploader.
INSERT INTO storage.buckets (id, name, public)
VALUES ('website-assets', 'website-assets', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "website_assets_public_read" ON storage.objects;
DROP POLICY IF EXISTS "website_assets_public_read" ON storage.objects;
CREATE POLICY "website_assets_public_read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'website-assets');

DROP POLICY IF EXISTS "website_assets_authenticated_upload" ON storage.objects;
DROP POLICY IF EXISTS "website_assets_authenticated_upload" ON storage.objects;
CREATE POLICY "website_assets_authenticated_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'website-assets'
  AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

DROP POLICY IF EXISTS "website_assets_authenticated_update" ON storage.objects;
DROP POLICY IF EXISTS "website_assets_authenticated_update" ON storage.objects;
CREATE POLICY "website_assets_authenticated_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'website-assets'
  AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
)
WITH CHECK (
  bucket_id = 'website-assets'
  AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- ===== 20260714140000_009_create_event_media_bucket.sql =====
-- Create event-media storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('event-media', 'event-media', true)
ON CONFLICT DO NOTHING;

-- Storage bucket policies for event-media
-- Allow authenticated users to read/select files
DROP POLICY IF EXISTS "Authenticated users can read event media" ON storage.objects;
CREATE POLICY "Authenticated users can read event media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-media' AND auth.role() = 'authenticated');

-- Allow authenticated users to upload files
DROP POLICY IF EXISTS "Authenticated users can upload to event-media" ON storage.objects;
CREATE POLICY "Authenticated users can upload to event-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'event-media' AND auth.role() = 'authenticated');

-- Allow authenticated users to update files
DROP POLICY IF EXISTS "Authenticated users can update event-media" ON storage.objects;
CREATE POLICY "Authenticated users can update event-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'event-media' AND auth.role() = 'authenticated');

-- Allow authenticated users to delete files
DROP POLICY IF EXISTS "Authenticated users can delete event-media" ON storage.objects;
CREATE POLICY "Authenticated users can delete event-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'event-media' AND auth.role() = 'authenticated');

-- Allow public access to read files (optional - for public galleries)
DROP POLICY IF EXISTS "Public can read event media" ON storage.objects;
CREATE POLICY "Public can read event media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-media');

-- ===== 20260714160000_011_create_event_media_storage_bucket.sql =====
-- Create the event-media storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types, created_at)
VALUES (
  'event-media',
  'event-media',
  true,
  52428800,  -- 50MB max file size
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/quicktime'],
  NOW()
)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Enable RLS on storage.objects
-- Drop all existing policies for event-media to avoid conflicts
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can read event media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload to event-media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can update event-media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can delete event-media" ON storage.objects;
DROP POLICY IF EXISTS "Public can read event media" ON storage.objects;
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated write access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete access" ON storage.objects;

-- Create new policies for event-media bucket
DROP POLICY IF EXISTS "Public read event-media" ON storage.objects;
CREATE POLICY "Public read event-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'event-media');

DROP POLICY IF EXISTS "Authenticated upload to event-media" ON storage.objects;
CREATE POLICY "Authenticated upload to event-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'event-media');

DROP POLICY IF EXISTS "Authenticated update event-media" ON storage.objects;
CREATE POLICY "Authenticated update event-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'event-media');

DROP POLICY IF EXISTS "Authenticated delete event-media" ON storage.objects;
CREATE POLICY "Authenticated delete event-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'event-media');

-- ===== 20260725143000_012_create_photos_storage_bucket.sql =====
-- Storage bucket used by app/dashboard/photographer/upload.
-- New uploads are stored as: {event_id}/{generated_filename.ext}
-- That first folder segment lets storage policies map an object back to its event.

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'photos',
  'photos',
  false,
  26214400,
  ARRAY['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = 26214400,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/heic', 'image/heif', 'image/webp'];

DROP POLICY IF EXISTS "photos_storage_public_read_active_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_public_read_active_events" ON storage.objects;
CREATE POLICY "photos_storage_public_read_active_events"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(name))[1]
      AND e.is_public = true
  )
);

DROP POLICY IF EXISTS "photos_storage_photographer_insert_own_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_photographer_insert_own_events" ON storage.objects;
CREATE POLICY "photos_storage_photographer_insert_own_events"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE e.id::text = (storage.foldername(name))[1]
      AND (
        e.photographer_id = auth.uid()
        OR p.role = 'admin'
      )
  )
);

DROP POLICY IF EXISTS "photos_storage_photographer_update_own_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_photographer_update_own_events" ON storage.objects;
CREATE POLICY "photos_storage_photographer_update_own_events"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE e.id::text = (storage.foldername(name))[1]
      AND (
        e.photographer_id = auth.uid()
        OR p.role = 'admin'
      )
  )
)
WITH CHECK (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE e.id::text = (storage.foldername(name))[1]
      AND (
        e.photographer_id = auth.uid()
        OR p.role = 'admin'
      )
  )
);

DROP POLICY IF EXISTS "photos_storage_photographer_delete_own_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_photographer_delete_own_events" ON storage.objects;
CREATE POLICY "photos_storage_photographer_delete_own_events"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    LEFT JOIN public.profiles p ON p.id = auth.uid()
    WHERE e.id::text = (storage.foldername(name))[1]
      AND (
        e.photographer_id = auth.uid()
        OR p.role = 'admin'
      )
  )
);

-- ===== 20260725150000_013_add_event_type_fields_to_events.sql =====
ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS event_type text,
ADD COLUMN IF NOT EXISTS photoshoot_category text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'events_event_type_check'
      AND conrelid = 'public.events'::regclass
  ) THEN
    ALTER TABLE public.events
    ADD CONSTRAINT events_event_type_check
    CHECK (event_type IS NULL OR event_type IN ('coverage', 'photoshoot'));
  END IF;
END $$;

-- ===== 20260725153000_014_loosen_photos_storage_unsigned_writes.sql =====
-- Allow the unsigned photographer workspace flow to upload, update, and delete
-- objects in the photos bucket. Public reads remain gated by events.is_public
-- in the 012 photos bucket migration.

DROP POLICY IF EXISTS "photos_storage_photographer_insert_own_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_photographer_update_own_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_photographer_delete_own_events" ON storage.objects;

DROP POLICY IF EXISTS "photos_storage_unsigned_insert" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_unsigned_insert" ON storage.objects;
CREATE POLICY "photos_storage_unsigned_insert"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(name))[1]
  )
);

DROP POLICY IF EXISTS "photos_storage_unsigned_update" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_unsigned_update" ON storage.objects;
CREATE POLICY "photos_storage_unsigned_update"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(name))[1]
  )
)
WITH CHECK (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(name))[1]
  )
);

DROP POLICY IF EXISTS "photos_storage_unsigned_delete" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_unsigned_delete" ON storage.objects;
CREATE POLICY "photos_storage_unsigned_delete"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(name))[1]
  )
);

-- ===== 20260725154500_015_fix_photos_storage_policy_name_reference.sql =====
-- Fix ambiguous "name" references in photos storage policies.
-- The previous policies resolved name as public.events.name inside EXISTS,
-- not storage.objects.name, so object uploads could not match the event id
-- folder prefix.

DROP POLICY IF EXISTS "photos_storage_public_read_active_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_public_read_active_events" ON storage.objects;
CREATE POLICY "photos_storage_public_read_active_events"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(storage.objects.name))[1]
      AND e.is_public = true
  )
);

DROP POLICY IF EXISTS "photos_storage_unsigned_insert" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_unsigned_insert" ON storage.objects;
CREATE POLICY "photos_storage_unsigned_insert"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(storage.objects.name))[1]
  )
);

DROP POLICY IF EXISTS "photos_storage_unsigned_update" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_unsigned_update" ON storage.objects;
CREATE POLICY "photos_storage_unsigned_update"
ON storage.objects FOR UPDATE
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(storage.objects.name))[1]
  )
)
WITH CHECK (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(storage.objects.name))[1]
  )
);

DROP POLICY IF EXISTS "photos_storage_unsigned_delete" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_unsigned_delete" ON storage.objects;
CREATE POLICY "photos_storage_unsigned_delete"
ON storage.objects FOR DELETE
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(storage.objects.name))[1]
  )
);

-- ===== 20260725160000_016_add_mobile_event_banner.sql =====
ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS mobile_cover_image_url text;

-- ===== 20260725162000_017_allow_unsigned_photos_storage_preview_read.sql =====
-- The dashboard currently supports unsigned photographer workspace access.
-- Allow event photo objects to render in photographer previews for any
-- object stored under an existing event id folder.

DROP POLICY IF EXISTS "photos_storage_public_read_active_events" ON storage.objects;
DROP POLICY IF EXISTS "photos_storage_public_read_active_events" ON storage.objects;
CREATE POLICY "photos_storage_public_read_active_events"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'photos'
  AND EXISTS (
    SELECT 1
    FROM public.events e
    WHERE e.id::text = (storage.foldername(storage.objects.name))[1]
  )
);

-- ===== 20260726120000_update_rub_shoots_contact_info.sql =====
UPDATE site_content
SET value = value
  || jsonb_build_object(
    'phones', jsonb_build_array('0705 500291'),
    'addressLine1', 'Adonai Plaza Opp Be Energy Petrol Station',
    'addressLine2', 'Kampala - Entebbe Rd',
    'city', 'Kampala',
    'country', 'Uganda',
    'mapAddress', 'Adonai Plaza Opp Be Energy Petrol Station, Kampala - Entebbe Rd, Kampala, Uganda'
  ),
  updated_at = now()
WHERE key = 'business';

-- ===== 20260726143000_add_team_members_public_page_fields.sql =====
ALTER TABLE public.team_members
  ADD COLUMN IF NOT EXISTS photo_url text,
  ADD COLUMN IF NOT EXISTS social_links jsonb DEFAULT '{}'::jsonb;

UPDATE public.team_members
SET photo_url = COALESCE(photo_url, image_url)
WHERE photo_url IS NULL
  AND image_url IS NOT NULL;

UPDATE public.team_members
SET
  bio = COALESCE(bio, 'Ruben leads the creative direction for Rub Shoots, shaping each session with calm confidence and a strong eye for emotion. He specializes in weddings, introductions, and portraits with a clean, timeless finish.'),
  social_links = COALESCE(social_links, '{"instagram": "", "tiktok": ""}'::jsonb)
WHERE name = 'Ruben Mensah';

UPDATE public.team_members
SET
  bio = COALESCE(bio, 'Ama brings a thoughtful portrait sensibility to the team, helping clients feel natural in front of the camera. Her work focuses on connection, flattering light, and elegant storytelling.'),
  social_links = COALESCE(social_links, '{"instagram": "", "tiktok": ""}'::jsonb)
WHERE name = 'Ama Darko';

UPDATE public.team_members
SET
  bio = COALESCE(bio, 'Kofi documents fast-moving events with patience, awareness, and a sharp instinct for meaningful moments. He is especially strong at capturing candid emotion without interrupting the celebration.'),
  social_links = COALESCE(social_links, '{"instagram": "", "tiktok": ""}'::jsonb)
WHERE name = 'Kofi Asante';

INSERT INTO public.team_members (name, role, bio, photo_url, image_url, social_links, sort_order, is_active)
SELECT *
FROM (VALUES
  (
    'Grace Nakato',
    'Videographer',
    'Grace creates cinematic films that preserve the pace, sound, and feeling of each celebration. She works closely with the photo team so video coverage feels effortless and complete.',
    'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=600',
    '{"instagram": "", "tiktok": ""}'::jsonb,
    4,
    true
  ),
  (
    'Daniel Okello',
    'Photo Editor',
    'Daniel shapes the final gallery with consistent color, polished retouching, and a careful respect for each photographer''s intent. His editing gives every delivery the warm Rub Shoots finish.',
    'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=600',
    '{"instagram": "", "tiktok": ""}'::jsonb,
    5,
    true
  ),
  (
    'Miriam Achieng',
    'Studio Manager',
    'Miriam keeps bookings, timelines, and client communication running smoothly from inquiry to delivery. She makes sure every session is organized, welcoming, and easy to enjoy.',
    'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=600',
    'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=600',
    '{"instagram": "", "tiktok": ""}'::jsonb,
    6,
    true
  )
) AS v(name, role, bio, photo_url, image_url, social_links, sort_order, is_active)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.team_members
  WHERE team_members.name = v.name
);

ALTER TABLE public.team_members
  ALTER COLUMN social_links SET DEFAULT '{}'::jsonb;

DROP POLICY IF EXISTS "team_members_select_public" ON public.team_members;
DROP POLICY IF EXISTS "team_members_select_public" ON public.team_members;
CREATE POLICY "team_members_select_public" ON public.team_members
FOR SELECT TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "team_members_insert_authenticated" ON public.team_members;
DROP POLICY IF EXISTS "team_members_update_authenticated" ON public.team_members;
DROP POLICY IF EXISTS "team_members_delete_authenticated" ON public.team_members;

DROP POLICY IF EXISTS "team_members_insert_admin" ON public.team_members;
DROP POLICY IF EXISTS "team_members_insert_admin" ON public.team_members;
CREATE POLICY "team_members_insert_admin" ON public.team_members
FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
));

DROP POLICY IF EXISTS "team_members_update_admin" ON public.team_members;
DROP POLICY IF EXISTS "team_members_update_admin" ON public.team_members;
CREATE POLICY "team_members_update_admin" ON public.team_members
FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
));

DROP POLICY IF EXISTS "team_members_delete_admin" ON public.team_members;
DROP POLICY IF EXISTS "team_members_delete_admin" ON public.team_members;
CREATE POLICY "team_members_delete_admin" ON public.team_members
FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.profiles
  WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
));

-- ===== 20260727110000_harden_admin_workspace_access.sql =====
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

CREATE TABLE IF NOT EXISTS public.admin_login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  success boolean NOT NULL,
  reason text,
  ip_address text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_login_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admin_login_attempts_select_admin" ON public.admin_login_attempts;
DROP POLICY IF EXISTS "admin_login_attempts_select_admin" ON public.admin_login_attempts;
CREATE POLICY "admin_login_attempts_select_admin" ON public.admin_login_attempts
FOR SELECT TO authenticated
USING (public.is_admin());

ALTER TABLE public.site_content
  ADD COLUMN IF NOT EXISTS updated_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

DROP POLICY IF EXISTS "site_content_insert_authenticated" ON public.site_content;
DROP POLICY IF EXISTS "site_content_update_authenticated" ON public.site_content;
DROP POLICY IF EXISTS "site_content_delete_authenticated" ON public.site_content;
DROP POLICY IF EXISTS "site_content_insert_admin" ON public.site_content;
DROP POLICY IF EXISTS "site_content_update_admin" ON public.site_content;
DROP POLICY IF EXISTS "site_content_delete_admin" ON public.site_content;

DROP POLICY IF EXISTS "site_content_insert_admin" ON public.site_content;
CREATE POLICY "site_content_insert_admin" ON public.site_content
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_content_update_admin" ON public.site_content;
CREATE POLICY "site_content_update_admin" ON public.site_content
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_content_delete_admin" ON public.site_content;
CREATE POLICY "site_content_delete_admin" ON public.site_content
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "site_faqs_insert_authenticated" ON public.site_faqs;
DROP POLICY IF EXISTS "site_faqs_update_authenticated" ON public.site_faqs;
DROP POLICY IF EXISTS "site_faqs_delete_authenticated" ON public.site_faqs;
DROP POLICY IF EXISTS "site_faqs_insert_admin" ON public.site_faqs;
DROP POLICY IF EXISTS "site_faqs_update_admin" ON public.site_faqs;
DROP POLICY IF EXISTS "site_faqs_delete_admin" ON public.site_faqs;

DROP POLICY IF EXISTS "site_faqs_insert_admin" ON public.site_faqs;
CREATE POLICY "site_faqs_insert_admin" ON public.site_faqs
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_faqs_update_admin" ON public.site_faqs;
CREATE POLICY "site_faqs_update_admin" ON public.site_faqs
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_faqs_delete_admin" ON public.site_faqs;
CREATE POLICY "site_faqs_delete_admin" ON public.site_faqs
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "testimonials_insert_admin" ON public.testimonials;
DROP POLICY IF EXISTS "testimonials_update_admin" ON public.testimonials;
DROP POLICY IF EXISTS "testimonials_delete_admin" ON public.testimonials;

DROP POLICY IF EXISTS "testimonials_insert_admin" ON public.testimonials;
CREATE POLICY "testimonials_insert_admin" ON public.testimonials
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials_update_admin" ON public.testimonials;
CREATE POLICY "testimonials_update_admin" ON public.testimonials
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials_delete_admin" ON public.testimonials;
CREATE POLICY "testimonials_delete_admin" ON public.testimonials
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "categories_insert_admin" ON public.categories;
DROP POLICY IF EXISTS "categories_update_admin" ON public.categories;
DROP POLICY IF EXISTS "categories_delete_admin" ON public.categories;

DROP POLICY IF EXISTS "categories_insert_admin" ON public.categories;
CREATE POLICY "categories_insert_admin" ON public.categories
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_update_admin" ON public.categories;
CREATE POLICY "categories_update_admin" ON public.categories
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_delete_admin" ON public.categories;
CREATE POLICY "categories_delete_admin" ON public.categories
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "services_insert_admin" ON public.services;
DROP POLICY IF EXISTS "services_update_admin" ON public.services;
DROP POLICY IF EXISTS "services_delete_admin" ON public.services;

DROP POLICY IF EXISTS "services_insert_admin" ON public.services;
CREATE POLICY "services_insert_admin" ON public.services
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "services_update_admin" ON public.services;
CREATE POLICY "services_update_admin" ON public.services
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "services_delete_admin" ON public.services;
CREATE POLICY "services_delete_admin" ON public.services
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "packages_insert_admin" ON public.pricing_packages;
DROP POLICY IF EXISTS "packages_update_admin" ON public.pricing_packages;
DROP POLICY IF EXISTS "packages_delete_admin" ON public.pricing_packages;

DROP POLICY IF EXISTS "packages_insert_admin" ON public.pricing_packages;
CREATE POLICY "packages_insert_admin" ON public.pricing_packages
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "packages_update_admin" ON public.pricing_packages;
CREATE POLICY "packages_update_admin" ON public.pricing_packages
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "packages_delete_admin" ON public.pricing_packages;
CREATE POLICY "packages_delete_admin" ON public.pricing_packages
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "site_settings_insert_admin" ON public.site_settings;
DROP POLICY IF EXISTS "site_settings_update_admin" ON public.site_settings;
DROP POLICY IF EXISTS "site_settings_delete_admin" ON public.site_settings;

DROP POLICY IF EXISTS "site_settings_insert_admin" ON public.site_settings;
CREATE POLICY "site_settings_insert_admin" ON public.site_settings
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_settings_update_admin" ON public.site_settings;
CREATE POLICY "site_settings_update_admin" ON public.site_settings
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "site_settings_delete_admin" ON public.site_settings;
CREATE POLICY "site_settings_delete_admin" ON public.site_settings
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "team_members_insert_admin" ON public.team_members;
DROP POLICY IF EXISTS "team_members_update_admin" ON public.team_members;
DROP POLICY IF EXISTS "team_members_delete_admin" ON public.team_members;

DROP POLICY IF EXISTS "team_members_insert_admin" ON public.team_members;
CREATE POLICY "team_members_insert_admin" ON public.team_members
FOR INSERT TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "team_members_update_admin" ON public.team_members;
CREATE POLICY "team_members_update_admin" ON public.team_members
FOR UPDATE TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "team_members_delete_admin" ON public.team_members;
CREATE POLICY "team_members_delete_admin" ON public.team_members
FOR DELETE TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "website_assets_authenticated_upload" ON storage.objects;
DROP POLICY IF EXISTS "website_assets_authenticated_update" ON storage.objects;
DROP POLICY IF EXISTS "website_assets_authenticated_delete" ON storage.objects;

DROP POLICY IF EXISTS "website_assets_authenticated_upload" ON storage.objects;
CREATE POLICY "website_assets_authenticated_upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'website-assets'
  AND public.is_admin()
);

DROP POLICY IF EXISTS "website_assets_authenticated_update" ON storage.objects;
CREATE POLICY "website_assets_authenticated_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'website-assets'
  AND public.is_admin()
)
WITH CHECK (
  bucket_id = 'website-assets'
  AND public.is_admin()
);

DROP POLICY IF EXISTS "website_assets_authenticated_delete" ON storage.objects;
CREATE POLICY "website_assets_authenticated_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'website-assets'
  AND public.is_admin()
);

-- ===== 20260727120000_gallery_access_otp_flow.sql =====
ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS share_token text;

UPDATE public.events
SET share_token = replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
WHERE share_token IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS events_share_token_key
ON public.events (share_token)
WHERE share_token IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.gallery_access_otps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  phone_number text NOT NULL,
  full_name text NOT NULL,
  otp_code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gallery_access_otps_event_phone_created_idx
ON public.gallery_access_otps (event_id, phone_number, created_at DESC);

CREATE TABLE IF NOT EXISTS public.gallery_access_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  otp_id uuid REFERENCES public.gallery_access_otps(id) ON DELETE SET NULL,
  access_token_hash text NOT NULL UNIQUE,
  full_name text NOT NULL,
  phone_number text NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gallery_access_sessions_event_expires_idx
ON public.gallery_access_sessions (event_id, expires_at DESC);

ALTER TABLE public.gallery_access_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_access_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "gallery_access_otps_admin_select" ON public.gallery_access_otps;
DROP POLICY IF EXISTS "gallery_access_otps_admin_select" ON public.gallery_access_otps;
CREATE POLICY "gallery_access_otps_admin_select" ON public.gallery_access_otps
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'photographer')
  )
);

DROP POLICY IF EXISTS "gallery_access_sessions_admin_select" ON public.gallery_access_sessions;
DROP POLICY IF EXISTS "gallery_access_sessions_admin_select" ON public.gallery_access_sessions;
CREATE POLICY "gallery_access_sessions_admin_select" ON public.gallery_access_sessions
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'photographer')
  )
);

-- ===== 20261203120000_012_update_business_contact.sql =====
-- Update the public studio contact details and add the WhatsApp click-to-chat link.
UPDATE public.site_content
SET value = jsonb_set(
  jsonb_set(
    jsonb_set(
      value,
      '{phones}',
      jsonb_build_array('+256705500291'::text),
      true
    ),
    '{emails}',
    jsonb_build_array('rubshootsphotography@gmail.com'::text),
    true
  ),
  '{social,whatsapp}',
  to_jsonb('https://wa.me/256705500291'::text),
  true
)
WHERE key = 'business';

COMMIT;
