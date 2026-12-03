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
