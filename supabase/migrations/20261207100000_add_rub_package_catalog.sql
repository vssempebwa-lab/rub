-- Add the full package catalog shown in the Rub Packages PDF.
ALTER TABLE public.pricing_packages
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'General',
  ADD COLUMN IF NOT EXISTS duration text,
  ADD COLUMN IF NOT EXISTS number_of_photographers text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS cta_label text;

DELETE FROM public.pricing_packages
WHERE category IN (
  'Proposal', 'Kukyala', 'Kwanjula / Introduction', 'Wedding', 'Graduation Party',
  'Birthday Party', 'Graduation Photoshoot', 'Birthday Photoshoot', 'Indoor Photoshoot',
  'Outdoor Photoshoot', 'Conference Coverage', 'Drone Coverage', 'Tourism & Adventure'
);

INSERT INTO public.pricing_packages (
  category, name, tier, price, duration, number_of_photographers, description,
  features, notes, is_popular, sort_order
)
VALUES
  ('Proposal', 'Silver Package', 'silver', 500000, 'Proposal coverage', '1 photographer', 'Proposal photography package.', ARRAY['50 photos', 'A4 photobook', '1 A3 photoboard', 'Flash drive'], 'Professionally edited photos and online gallery.', false, 1),
  ('Proposal', 'Gold Package', 'gold', 1200000, 'Extended proposal coverage', '1 photographer, 1 videographer', 'Proposal photography and video package.', ARRAY['100 photos', 'A4 photobook', '2 A3 photoboards', 'Short video', 'Flash drive'], NULL, true, 2),
  ('Proposal', 'Platinum Package', 'premium', 1500000, 'Full proposal coverage', '1 photographer, 2 videographers', 'Full proposal coverage package.', ARRAY['150 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive', 'External HDD'], NULL, false, 3),

  ('Kukyala', 'Silver Package', 'silver', 850000, 'Event coverage', '1 photographer', 'Kukyala photography package.', ARRAY['150 photos', 'A4 photobook', '2 A3 photoboards', 'Short video', 'Flash drive'], NULL, false, 4),
  ('Kukyala', 'Gold Package', 'gold', 1500000, 'Extended event coverage', '1 photographer, 1 videographer', 'Kukyala photography and video package.', ARRAY['200 photos', 'A4 photobook', '2 A3 photoboards', 'Full video', 'Flash drive'], NULL, true, 5),
  ('Kukyala', 'Platinum Package', 'premium', 2000000, 'Full event coverage', '1 photographer, 2 videographers', 'Full Kukyala coverage package.', ARRAY['250 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive', 'External HDD'], NULL, false, 6),

  ('Graduation Party', 'Silver Package', 'silver', 400000, 'Party coverage', '1 photographer', 'Graduation celebration package.', ARRAY['50 photos', 'A4 photobook', '2 A4 photoboards'], NULL, false, 7),
  ('Graduation Party', 'Gold Package', 'gold', 800000, 'Extended party coverage', '1 photographer', 'Graduation party photography package.', ARRAY['100 photos', 'A4 photobook', '2 A4 photoboards', '1 A3 photoboard', 'Short video', 'Flash drive'], NULL, true, 8),
  ('Graduation Party', 'Platinum Package', 'premium', 1500000, 'Full party coverage', '1 photographer', 'Full graduation party package.', ARRAY['150 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive'], NULL, false, 9),

  ('Birthday Party', 'Silver Package', 'silver', 400000, 'Party coverage', '1 photographer', 'Birthday celebration package.', ARRAY['50 photos', 'A4 photobook', '2 A4 photoboards'], NULL, false, 10),
  ('Birthday Party', 'Gold Package', 'gold', 800000, 'Extended party coverage', '1 photographer', 'Birthday party photography package.', ARRAY['100 photos', 'A4 photobook', '2 A4 photoboards', '1 A3 photoboard', 'Short video', 'Flash drive'], NULL, true, 11),
  ('Birthday Party', 'Platinum Package', 'premium', 1500000, 'Full party coverage', '1 photographer', 'Full birthday party package.', ARRAY['150 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive'], NULL, false, 12),

  ('Graduation Photoshoot', 'Silver Package', 'silver', 100000, 'In-studio session', '1 photographer', 'In-studio graduation portraits.', ARRAY['7 high-resolution photos', 'Online gallery'], NULL, false, 13),
  ('Graduation Photoshoot', 'Gold Package', 'gold', 200000, 'In-studio session', '1 photographer', 'Graduation portrait package.', ARRAY['10 high-resolution photos', 'Online gallery', '1 A3 photoboard'], NULL, true, 14),
  ('Graduation Photoshoot', 'Platinum Package', 'premium', 400000, 'Group session', '1 photographer', 'Graduation group session for up to 5 people.', ARRAY['Up to 5 people', '7 individual photos each', '2 group photos', 'Online gallery'], NULL, false, 15),

  ('Birthday Photoshoot', 'Silver Package', 'silver', 100000, 'In-studio session', '1 photographer', 'In-studio birthday portraits.', ARRAY['7 high-resolution photos', 'Online gallery'], NULL, false, 16),
  ('Birthday Photoshoot', 'Gold Package', 'gold', 200000, 'In-studio session', '1 photographer', 'Birthday portrait package.', ARRAY['10 high-resolution photos', '1 A3 photoboard', 'Online gallery'], NULL, true, 17),
  ('Birthday Photoshoot', 'Platinum Package', 'premium', 400000, 'In-studio session', '1 photographer', 'Premium birthday portrait package.', ARRAY['15 high-resolution photos', 'Reel video', 'Online gallery', '1 A3 photoboard'], NULL, false, 18),

  ('Indoor Photoshoot', 'Silver Package', 'silver', 100000, 'In-studio session', '1 photographer', 'Indoor studio portrait package.', ARRAY['5 high-resolution photos', 'Online gallery'], NULL, false, 19),
  ('Indoor Photoshoot', 'Gold Package', 'gold', 200000, 'In-studio session', '1 photographer', 'Indoor studio portrait package.', ARRAY['10 high-resolution photos', '1 A3 photoboard', 'Online gallery'], NULL, true, 20),
  ('Indoor Photoshoot', 'Platinum Package', 'premium', 400000, 'In-studio session', '1 photographer', 'Premium indoor studio portrait package.', ARRAY['15 high-resolution photos', 'Make-up', 'Online gallery', '2 A3 photoboards'], NULL, false, 21),

  ('Outdoor Photoshoot', 'Silver Package', 'silver', 150000, 'Outdoor session', '1 photographer', 'Outdoor lifestyle portrait package.', ARRAY['10 high-resolution photos', 'Online gallery'], NULL, false, 22),
  ('Outdoor Photoshoot', 'Gold Package', 'gold', 200000, 'Outdoor session', '1 photographer', 'Outdoor portrait package.', ARRAY['15 high-resolution photos', '1 A3 photoboard', 'Online gallery'], NULL, true, 23),
  ('Outdoor Photoshoot', 'Platinum Package', 'premium', 350000, 'Outdoor session', '1 photographer', 'Premium outdoor portrait package.', ARRAY['Make-up', '15 high-resolution photos', 'Online gallery', '1 A3 photoboard'], NULL, false, 24),

  ('Conference Coverage', 'Half-Day Executive Package', 'silver', 850000, 'Half-day coverage', '1 lead corporate photographer', 'Conference executive package.', ARRAY['Keynote, panel and VIP arrival coverage', '80–120 high-resolution color-graded photos', '15–20 same-day press/social selects', 'Private online gallery within 48 hours'], NULL, false, 25),
  ('Conference Coverage', 'Full-Day Conference Standard', 'gold', 1500000, 'Full-day coverage', '1 lead photographer, 1 second shooter / lighting assistant', 'Standard full-day conference coverage.', ARRAY['Plenary, breakout, exhibition, VIP and awards coverage', '200–300 fully retouched photos', 'Real-time social media feed', 'Branded gallery and USB delivery within 72 hours'], NULL, true, 26),
  ('Conference Coverage', 'Multi-Day / Summit Media Suite', 'premium', 1000000, 'Per day', '2 photographers, 1 cinematographer, 1 on-site editor', 'Multi-day summit media package.', ARRAY['Complete plenary and exhibition coverage', '350+ edited photographs per day', 'Instant PR and live-posting photo stream', '2–3 minute cinematic conference aftermovie', 'Raw and edited archive on external storage'], NULL, false, 27),

  ('Drone Coverage', 'Half-Day Commercial & Real Estate Aerial', 'silver', 400000, 'Up to 2 hours on site', '1 licensed drone pilot', 'Commercial and real-estate aerial package.', ARRAY['25–35 aerial photos', '3–5 stabilized 4K video clips', 'Digital delivery within 48 hours'], NULL, false, 28),
  ('Drone Coverage', 'Full-Day Production & Multi-Site Aerial', 'gold', 600000, 'Up to 4 hours on site', '1 licensed drone pilot, 1 visual observer / camera operator', 'Full-day aerial production package.', ARRAY['50+ aerial photos', '60–90 second edited 4K video', 'Full 4K source archive', 'Delivery within 72 hours'], NULL, true, 29),
  ('Drone Coverage', 'Aerial & Drone Coverage Suite', 'premium', 1000000, 'Up to 8 hours on site', 'Senior drone pilot and aerial cinematographer', 'Premium aerial production package.', ARRAY['100+ aerial photos', '2–3 minute cinematic 4K film', 'Complete raw footage handover', 'Cloud backup'], NULL, false, 30),

  ('Tourism & Adventure', 'Single-Day Adventure & Excursion', 'silver', 1200000, 'Up to 8 hours', '1 photographer / hybrid videographer', 'Adventure and destination package.', ARRAY['100–150 high-resolution photos', '3 vertical social media reels', 'Private online gallery within 72 hours'], NULL, false, 31),
  ('Tourism & Adventure', '3-Day Safari & Lodge Commercial', 'gold', 3500000, '3 days', '1 photographer, 1 cinematographer / licensed drone pilot', 'Safari lodge commercial package.', ARRAY['250+ commercial photographs', '2–3 minute destination film', '5 short social media cutdowns', 'Raw and edited archive on external drive'], NULL, true, 32),
  ('Tourism & Adventure', 'Multi-Day Expedition & Documentary', 'premium', 1400000, 'Per day', 'Senior photographer and cinematographer / drone pilot', 'Expedition documentary package.', ARRAY['500+ high-resolution photos', '5–8 minute brand documentary', 'Daily social media teaser clips', 'Full commercial usage rights', 'Organized hard-drive asset library'], NULL, false, 33);
