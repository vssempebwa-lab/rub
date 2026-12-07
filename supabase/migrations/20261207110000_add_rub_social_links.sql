-- Set Rub Shoots public social media links.
UPDATE public.site_content
SET value = jsonb_set(
  jsonb_set(
    jsonb_set(
      jsonb_set(
        COALESCE(value, '{}'::jsonb),
        '{social,instagram}',
        '"https://www.instagram.com/rub_shoots_photography/"'::jsonb,
        true
      ),
      '{social,facebook}',
      '"https://www.facebook.com/share/p/1E5ygiZU7e/"'::jsonb,
      true
    ),
    '{social,tiktok}',
    '"https://www.tiktok.com/@rub_shoots_photography?is_from_webapp=1&sender_device=pc"'::jsonb,
    true
  ),
  '{social,twitter}',
  '"https://www.tiktok.com/@rub_shoots_photography?is_from_webapp=1&sender_device=pc"'::jsonb,
  true
)
WHERE key = 'business';
