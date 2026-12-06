-- Studio moved to Honora Plaza HC3 Level 2.
UPDATE public.site_content
SET value = value || jsonb_build_object(
    'addressLine1', 'Honora Plaza HC3 Level 2 Opp Be Energy Petrol Station',
    'addressLine2', 'Kampala - Entebbe Rd',
    'city', 'Kampala',
    'country', 'Uganda',
    'mapAddress', 'Honora Plaza HC3 Level 2 Opp Be Energy Petrol Station, Kampala - Entebbe Rd, Kampala, Uganda'
  ),
  updated_at = now()
WHERE key = 'business';
