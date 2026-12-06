export type PricingCategory = 'event' | 'photoshoot';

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

export type EventPricingContext = {
  id: string;
  name: string;
  category: 'event';
  description: string;
  tiers: readonly EventPricingTier[];
};

export type PhotoshootPricingItem = PricingPackage & {
  id: string;
  category: 'photoshoot';
  shootType: string;
};

export const currencyCode = 'UGX';

export const contactLink = '/contact';

export const eventPackageNote =
  'Full coverage is done on both sides (Bride & Groom). Captured with full-frame cameras and premium lights.';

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
      '2 premium A2 photo boards + 4 A3 boards',
    ],
    notes: eventPackageNote,
    isFeatured: true,
  },
  {
    tier: 'Platinum',
    name: 'Platinum Package',
    price: 5500000,
    duration: 'Full day coverage',
    numberOfPhotographers: '2 photographers, 3 videographers',
    deliverables: [
      '500+ professionally edited photos',
      'Full video coverage',
      'Short cinematic highlight (montage)',
      'Drone coverage',
      '3 A3 photobooks (extended)',
      'Hard drive (full delivery)',
      'Online gallery (sharing & downloads)',
      'Premium 2xA3, 2xA2, 1xA1 photo boards',
      'Same-day teaser video',
      'Live stream',
      'Memory lane',
    ],
    notes: eventPackageNote,
  },
];

export const eventPricing: readonly EventPricingContext[] = [
  {
    id: 'introduction',
    name: 'Introduction Ceremony',
    category: 'event',
    description:
      'Traditional ceremony coverage with the shared Mikolo Silver, Gold, and Platinum structure.',
    tiers: eventPricingTiers,
  },
  {
    id: 'wedding',
    name: 'Wedding',
    category: 'event',
    description:
      'Wedding day coverage using the same trusted Mikolo Silver, Gold, and Platinum package structure.',
    tiers: eventPricingTiers,
  },
];

export const photoshootPricing: readonly PhotoshootPricingItem[] = [
  {
    id: 'indoor',
    category: 'photoshoot',
    shootType: 'Indoor Photoshoot',
    name: 'Indoor Studio Session',
    price: 150000,
    duration: '2 hours',
    numberOfPhotographers: '1 photographer',
    deliverables: [
      '50 high-quality edited photos',
      'Studio lighting setup',
      'Professionally edited photos',
      'Online gallery for sharing & downloads',
    ],
  },
  {
    id: 'outdoor',
    category: 'photoshoot',
    shootType: 'Outdoor Photoshoot',
    name: 'Outdoor Lifestyle Session',
    price: 200000,
    duration: '3 hours',
    numberOfPhotographers: '1 photographer',
    deliverables: [
      '75 high-quality edited photos',
      'Location-based creative direction',
      'Professionally edited photos',
      'Online gallery for sharing & downloads',
    ],
  },
  {
    id: 'family-newborn',
    category: 'photoshoot',
    shootType: 'Portrait - Family & Newborn',
    name: 'Family & Newborn Portraits',
    price: 250000,
    duration: '2.5 hours',
    numberOfPhotographers: '1 photographer',
    deliverables: [
      '60 edited photos',
      'Gentle guided portrait session',
      'Professional editing',
      'Online gallery for sharing & downloads',
    ],
  },
  {
    id: 'headshots',
    category: 'photoshoot',
    shootType: 'Portrait - Headshots',
    name: 'Professional Headshots',
    price: 120000,
    duration: '1 hour',
    numberOfPhotographers: '1 photographer',
    deliverables: [
      '30 professionally edited headshots',
      'Clean portrait lighting',
      'Web and profile-ready image delivery',
      'Digital download via secure link',
    ],
  },
  {
    id: 'boudoir',
    category: 'photoshoot',
    shootType: 'Portrait - Boudoir',
    name: 'Boudoir Portrait Session',
    price: 300000,
    duration: '2 hours',
    numberOfPhotographers: '1 photographer',
    deliverables: [
      '50 edited photos',
      'Private guided portrait session',
      'Professional editing',
      'Secure online gallery delivery',
    ],
  },
  {
    id: 'commercial',
    category: 'photoshoot',
    shootType: 'Commercial Photoshoot',
    name: 'Commercial Brand Session',
    price: 500000,
    duration: '4 hours',
    numberOfPhotographers: '2 photographers',
    deliverables: [
      '100 professionally edited images',
      'Product, team, or campaign imagery',
      'Professionally edited photos',
      'Usage rights confirmation included',
    ],
    notes: 'Usage rights included for marketing and portfolio purposes.',
  },
];
