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
        id: 'kwanjula-introduction',
        name: 'Kwanjula / Introduction',
        description: 'Kwanjula coverage for both families, from arrival to the final blessings.',
        tiers: eventPricingTiers,
      },
      {
        id: 'wedding',
        name: 'Wedding',
        description: 'Wedding day coverage from preparations and the ceremony through to the reception.',
        tiers: eventPricingTiers,
      },
    ],
  },
];

export function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
