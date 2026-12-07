export type EventTierName = 'Silver' | 'Gold' | 'Platinum';

export type PricingPackage = {
  name: string;
  price: number | null;
  duration: string;
  numberOfPhotographers: string;
  deliverables: string[];
  notes?: string;
  ctaLabel?: string;
};

export type EventPricingTier = PricingPackage & {
  tier: EventTierName;
  isFeatured?: boolean;
};

/** One service (e.g. "Wedding") and its Silver, Gold and Platinum packages. */
export type ServicePricing = {
  id: string;
  name: string;
  description: string;
  tiers: readonly EventPricingTier[];
};

/** A service group from the Services page (e.g. "Ceremonies"), holding its services' pricing. */
export type PricingGroup = {
  id: string;
  name: string;
  services: readonly ServicePricing[];
};

export const currencyCode = 'UGX';

export const contactLink = '/contact';

export const eventPackageNote =
  'Full coverage is done on both sides (Bride & Groom), captured with full-frame cameras and premium lights.';

export const eventPricingTiers: readonly EventPricingTier[] = [
  {
    tier: 'Silver',
    name: 'Silver Package',
    price: 3000000,
    duration: 'Full coverage - 12 hrs',
    numberOfPhotographers: '1 photographer, 2 videographers',
    deliverables: [
      '250 professionally edited photos',
      'Full video coverage',
      'Short cinematic highlight (montage)',
      'Drone coverage',
      'A4 photobook (standard)',
      'Flash disk (full delivery)',
      'Online gallery (sharing & downloads)',
      '2 premium A2 photo boards',
    ],
    notes: eventPackageNote,
  },
  {
    tier: 'Gold',
    name: 'Gold Package',
    price: 4000000,
    duration: 'Full coverage - 15 hrs',
    numberOfPhotographers: '2 photographers, 2 videographers',
    deliverables: [
      '350 professionally edited photos',
      'Full video coverage',
      'Short cinematic highlight (montage)',
      'Drone coverage',
      'A3 photobook (standard)',
      'Hard drive (full delivery)',
      'Online gallery (sharing & downloads)',
      '2 premium A2 photo boards',
      '4 A3 photo boards',
    ],
    notes: eventPackageNote,
    isFeatured: true,
  },
  {
    tier: 'Platinum',
    name: 'Platinum Package',
    price: 5500000,
    duration: 'Full-day coverage',
    numberOfPhotographers: '2 photographers, 3 videographers',
    deliverables: [
      '500+ professionally edited photos',
      'Full video coverage',
      'Short cinematic highlight (montage)',
      'Drone coverage',
      '3 A3 photobooks (extended)',
      'Hard drive (full delivery)',
      'Online gallery (sharing & downloads)',
      'Premium photo boards: 2 A3, 2 A2 and 1 A1',
      'Same-day teaser video',
      'Live streaming',
      'Memory lane',
    ],
    notes: eventPackageNote,
  },
];

// Shown only if the pricing table can't be reached; the live prices come from Supabase.
export const fallbackPricingGroups: readonly PricingGroup[] = [
  {
    id: 'ceremonies',
    name: 'Ceremonies',
    services: [
      {
        id: 'proposal',
        name: 'Proposal',
        description: 'Proposal photography packages for an intimate or fully styled moment.',
        tiers: [
          { tier: 'Silver', name: 'Silver Package', price: 500000, duration: 'Proposal coverage', numberOfPhotographers: '1 photographer', deliverables: ['50 photos', 'A4 photobook', '1 A3 photoboard', 'Flash drive'], notes: 'Professionally edited photos and online gallery.' },
          { tier: 'Gold', name: 'Gold Package', price: 1200000, duration: 'Extended proposal coverage', numberOfPhotographers: '1 photographer, 1 videographer', deliverables: ['100 photos', 'A4 photobook', '2 A3 photoboards', 'Short video', 'Flash drive'], isFeatured: true },
          { tier: 'Platinum', name: 'Platinum Package', price: 1500000, duration: 'Full proposal coverage', numberOfPhotographers: '1 photographer, 2 videographers', deliverables: ['150 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive', 'External HDD'] },
        ],
      },
      {
        id: 'kukyla',
        name: 'Kukyala',
        description: 'Kukyala coverage packages for the bride and groom families.',
        tiers: [
          { tier: 'Silver', name: 'Silver Package', price: 850000, duration: 'Event coverage', numberOfPhotographers: '1 photographer', deliverables: ['150 photos', 'A4 photobook', '2 A3 photoboards', 'Short video', 'Flash drive'] },
          { tier: 'Gold', name: 'Gold Package', price: 1500000, duration: 'Extended event coverage', numberOfPhotographers: '1 photographer, 1 videographer', deliverables: ['200 photos', 'A4 photobook', '2 A3 photoboards', 'Full video', 'Flash drive'], isFeatured: true },
          { tier: 'Platinum', name: 'Platinum Package', price: 2000000, duration: 'Full event coverage', numberOfPhotographers: '1 photographer, 2 videographers', deliverables: ['250 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive', 'External HDD'] },
        ],
      },
      { id: 'kwanjula-introduction', name: 'Kwanjula / Introduction', description: 'Kwanjula coverage for both families, from arrival to the final blessings.', tiers: eventPricingTiers },
      { id: 'wedding', name: 'Wedding', description: 'Wedding day coverage from preparations and the ceremony through to the reception.', tiers: eventPricingTiers },
    ],
  },
  {
    id: 'parties',
    name: 'Parties',
    services: [
      {
        id: 'graduation-party', name: 'Graduation Party', description: 'Graduation celebration photography packages.', tiers: [
          { tier: 'Silver', name: 'Silver Package', price: 400000, duration: 'Party coverage', numberOfPhotographers: '1 photographer', deliverables: ['50 photos', 'A4 photobook', '2 A4 photoboards'] },
          { tier: 'Gold', name: 'Gold Package', price: 800000, duration: 'Extended party coverage', numberOfPhotographers: '1 photographer', deliverables: ['100 photos', 'A4 photobook', '2 A4 photoboards', '1 A3 photoboard', 'Short video', 'Flash drive'], isFeatured: true },
          { tier: 'Platinum', name: 'Platinum Package', price: 1500000, duration: 'Full party coverage', numberOfPhotographers: '1 photographer', deliverables: ['150 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive'] },
        ],
      },
      {
        id: 'birthday-party', name: 'Birthday Party', description: 'Birthday celebration photography packages.', tiers: [
          { tier: 'Silver', name: 'Silver Package', price: 400000, duration: 'Party coverage', numberOfPhotographers: '1 photographer', deliverables: ['50 photos', 'A4 photobook', '2 A4 photoboards'] },
          { tier: 'Gold', name: 'Gold Package', price: 800000, duration: 'Extended party coverage', numberOfPhotographers: '1 photographer', deliverables: ['100 photos', 'A4 photobook', '2 A4 photoboards', '1 A3 photoboard', 'Short video', 'Flash drive'], isFeatured: true },
          { tier: 'Platinum', name: 'Platinum Package', price: 1500000, duration: 'Full party coverage', numberOfPhotographers: '1 photographer', deliverables: ['150 photos', 'A3 photobook', '2 A3 photoboards', 'Short and full video', 'Flash drive'] },
        ],
      },
    ],
  },
  {
    id: 'photoshoots',
    name: 'Photoshoots',
    services: [
      { id: 'graduation-photoshoot', name: 'Graduation Photoshoot', description: 'Studio and group graduation portrait packages.', tiers: [
        { tier: 'Silver', name: 'Silver Package', price: 100000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['7 high-resolution photos', 'Online gallery'] },
        { tier: 'Gold', name: 'Gold Package', price: 200000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['10 high-resolution photos', 'Online gallery', '1 A3 photoboard'], isFeatured: true },
        { tier: 'Platinum', name: 'Platinum Package', price: 400000, duration: 'Group session', numberOfPhotographers: '1 photographer', deliverables: ['Up to 5 people', '7 individual photos each', '2 group photos', 'Online gallery'] },
      ] },
      { id: 'birthday-photoshoot', name: 'Birthday Photoshoot', description: 'Studio birthday portrait packages.', tiers: [
        { tier: 'Silver', name: 'Silver Package', price: 100000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['7 high-resolution photos', 'Online gallery'] },
        { tier: 'Gold', name: 'Gold Package', price: 200000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['10 high-resolution photos', '1 A3 photoboard', 'Online gallery'], isFeatured: true },
        { tier: 'Platinum', name: 'Platinum Package', price: 400000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['15 high-resolution photos', 'Reel video', 'Online gallery', '1 A3 photoboard'] },
      ] },
      { id: 'indoor-photoshoot', name: 'Indoor Photoshoot', description: 'Professional in-studio portrait sessions.', tiers: [
        { tier: 'Silver', name: 'Silver Package', price: 100000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['5 high-resolution photos', 'Online gallery'] },
        { tier: 'Gold', name: 'Gold Package', price: 200000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['10 high-resolution photos', '1 A3 photoboard', 'Online gallery'], isFeatured: true },
        { tier: 'Platinum', name: 'Platinum Package', price: 400000, duration: 'In-studio session', numberOfPhotographers: '1 photographer', deliverables: ['15 high-resolution photos', 'Make-up', 'Online gallery', '2 A3 photoboards'] },
      ] },
      { id: 'outdoor-photoshoot', name: 'Outdoor Photoshoot', description: 'Lifestyle and location portrait sessions.', tiers: [
        { tier: 'Silver', name: 'Silver Package', price: 150000, duration: 'Outdoor session', numberOfPhotographers: '1 photographer', deliverables: ['10 high-resolution photos', 'Online gallery'] },
        { tier: 'Gold', name: 'Gold Package', price: 200000, duration: 'Outdoor session', numberOfPhotographers: '1 photographer', deliverables: ['15 high-resolution photos', '1 A3 photoboard', 'Online gallery'], isFeatured: true },
        { tier: 'Platinum', name: 'Platinum Package', price: 350000, duration: 'Outdoor session', numberOfPhotographers: '1 photographer', deliverables: ['Make-up', '15 high-resolution photos', 'Online gallery', '1 A3 photoboard'] },
      ] },
    ],
  },
  {
    id: 'corporate-events',
    name: 'Corporate & Events',
    services: [
      { id: 'conference-coverage', name: 'Conference Coverage', description: 'Professional corporate conference and event coverage.', tiers: [
        { tier: 'Silver', name: 'Half-Day Executive Package', price: 850000, duration: 'Half-day coverage', numberOfPhotographers: '1 lead corporate photographer', deliverables: ['Keynote, panel and VIP arrival coverage', '80–120 high-resolution color-graded photos', '15–20 same-day press selects', 'Private online gallery within 48 hours'] },
        { tier: 'Gold', name: 'Full-Day Conference Standard', price: 1500000, duration: 'Full-day coverage', numberOfPhotographers: '1 lead photographer, 1 second shooter / lighting assistant', deliverables: ['Plenary, breakout, exhibition and awards coverage', '200–300 fully retouched photos', 'Real-time social media feed', 'Branded gallery and USB delivery'], isFeatured: true },
        { tier: 'Platinum', name: 'Multi-Day / Summit Media Suite', price: 1000000, duration: 'Per day', numberOfPhotographers: '2 photographers, 1 cinematographer, 1 on-site editor', deliverables: ['Complete plenary and exhibition coverage', '350+ edited photographs per day', 'Instant PR and live-posting feed', '2–3 minute cinematic aftermovie', 'Raw and edited archive on external storage'] },
      ] },
      { id: 'drone-coverage', name: 'Drone Coverage', description: 'Licensed aerial photography and 4K video packages.', tiers: [
        { tier: 'Silver', name: 'Half-Day Commercial & Real Estate Aerial', price: 400000, duration: 'Up to 2 hours on site', numberOfPhotographers: '1 licensed drone pilot', deliverables: ['25–35 aerial photos', '3–5 stabilized 4K video clips', 'Digital delivery within 48 hours'] },
        { tier: 'Gold', name: 'Full-Day Production & Multi-Site Aerial', price: 600000, duration: 'Up to 4 hours on site', numberOfPhotographers: '1 licensed drone pilot, 1 visual observer', deliverables: ['50+ aerial photos', '60–90 second edited 4K video', 'Full 4K source archive', 'Delivery within 72 hours'], isFeatured: true },
        { tier: 'Platinum', name: 'Aerial & Drone Coverage Suite', price: 1000000, duration: 'Up to 8 hours on site', numberOfPhotographers: 'Senior drone pilot and aerial cinematographer', deliverables: ['100+ aerial photos', '2–3 minute cinematic 4K film', 'Complete raw footage handover', 'Cloud backup'] },
      ] },
      { id: 'tourism-adventure', name: 'Tourism & Adventure', description: 'Commercial visual documentation for destinations and adventure travel.', tiers: [
        { tier: 'Silver', name: 'Single-Day Adventure & Excursion', price: 1200000, duration: 'Up to 8 hours', numberOfPhotographers: '1 photographer / hybrid videographer', deliverables: ['100–150 high-resolution photos', '3 vertical social media reels', 'Private online gallery within 72 hours'] },
        { tier: 'Gold', name: '3-Day Safari & Lodge Commercial', price: 3500000, duration: '3 days', numberOfPhotographers: '1 photographer, 1 cinematographer / drone pilot', deliverables: ['250+ commercial photographs', '2–3 minute destination film', '5 short social media cutdowns', 'Raw and edited archive on external drive'], isFeatured: true },
        { tier: 'Platinum', name: 'Multi-Day Expedition & Documentary', price: 1400000, duration: 'Per day', numberOfPhotographers: 'Senior photographer and cinematographer / drone pilot', deliverables: ['500+ high-resolution photos', '5–8 minute brand documentary', 'Daily social media teaser clips', 'Full commercial usage rights', 'Organized hard-drive asset library'] },
      ] },
    ],
  },
];

export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
