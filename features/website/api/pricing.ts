import { supabase } from '@/lib/supabase';
import {
  fallbackPricingGroups,
  slugify,
  type EventPricingTier,
  type PricingGroup,
  type ServicePricing,
} from '@/lib/pricing-data';
import type { PricingPackage as PricingPackageRow } from '@/types';

const OTHER_GROUP = 'More packages';
const TIER_RANK: Record<string, number> = { silver: 0, gold: 1, premium: 2, platinum: 2, custom: 3 };

function toTierName(tier: string): EventPricingTier['tier'] {
  if (tier === 'gold') return 'Gold';
  if (tier === 'premium' || tier === 'platinum') return 'Platinum';
  return 'Silver';
}

function toTier(pkg: PricingPackageRow): EventPricingTier {
  return {
    tier: toTierName(pkg.tier),
    name: pkg.name,
    price: pkg.price,
    duration: pkg.duration || 'Coverage details to confirm',
    numberOfPhotographers: pkg.number_of_photographers || 'Team size to confirm',
    deliverables: pkg.features ?? [],
    notes: pkg.notes ?? undefined,
    ctaLabel: pkg.cta_label ?? undefined,
    isFeatured: pkg.is_popular,
  };
}

function toRequestTier(service: ServiceRow): EventPricingTier {
  return {
    tier: 'Silver',
    name: `${service.name} Package`,
    price: service.starting_price,
    duration: 'Tailored coverage',
    numberOfPhotographers: 'To confirm',
    deliverables: [
      'Coverage tailored to your event',
      'Professionally edited photos',
      'Online gallery for sharing and downloads',
    ],
    notes: 'Contact us for a tailored quote.',
  };
}

type ServiceRow = {
  name: string;
  description: string | null;
  starting_price: number | null;
  sort_order: number | null;
  category_id: string | null;
};
type CategoryRow = { id: string; name: string; sort_order: number | null };

/**
 * Pricing grouped the same way as the Services page. Each package's "category" is the name of
 * the service it prices (e.g. "Wedding"); the service's own category supplies the group
 * (e.g. "Ceremonies"). A package whose name contains a service name ("Introduction & Wedding")
 * joins that service's group; one naming a group directly lands in that group; anything else is
 * listed under "More packages" so nothing an admin adds is ever hidden.
 */
export async function fetchPublicPricing(): Promise<PricingGroup[]> {
  const [packagesResult, servicesResult, categoriesResult] = await Promise.all([
    supabase.from('pricing_packages').select('*').order('sort_order'),
    supabase.from('services').select('name, description, starting_price, sort_order, category_id').order('sort_order'),
    supabase.from('categories').select('id, name, sort_order').order('sort_order'),
  ]);

  const packages = (packagesResult.data ?? []) as PricingPackageRow[];
  if (packagesResult.error || !packages.length) return [...fallbackPricingGroups];

  const services = (servicesResult.data ?? []) as ServiceRow[];
  const categories = (categoriesResult.data ?? []) as CategoryRow[];
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  const categoryByName = new Map(categories.map((category) => [category.name.toLowerCase(), category]));
  const serviceByName = new Map(services.map((service) => [service.name.toLowerCase(), service]));

  // group name -> service name -> packages, in first-seen order
  const grouped = new Map<string, Map<string, PricingPackageRow[]>>();
  for (const pkg of packages) {
    const serviceName = pkg.category?.trim() || OTHER_GROUP;
    const key = serviceName.toLowerCase();
    // A combined package such as "Introduction & Wedding" sits with the service it names.
    const service =
      serviceByName.get(key) ?? services.find((candidate) => key.includes(candidate.name.toLowerCase()));
    const groupName =
      (service?.category_id && categoryById.get(service.category_id)?.name) ||
      categoryByName.get(serviceName.toLowerCase())?.name ||
      OTHER_GROUP;
    const servicesInGroup = grouped.get(groupName) ?? new Map<string, PricingPackageRow[]>();
    servicesInGroup.set(serviceName, [...(servicesInGroup.get(serviceName) ?? []), pkg]);
    grouped.set(groupName, servicesInGroup);
  }

  // Keep services visible even before an admin has created package rows for them.
  // This is what makes categories such as graduation, corporate and other events
  // appear on the public pricing page instead of silently disappearing.
  for (const service of services) {
    const serviceName = service.name.trim();
    if (!serviceName) continue;
    const existingGroup = Array.from(grouped.values()).find((serviceMap) =>
      Array.from(serviceMap.keys()).some((name) => name.toLowerCase() === serviceName.toLowerCase()),
    );
    if (existingGroup) continue;

    const groupName =
      (service.category_id && categoryById.get(service.category_id)?.name) ||
      OTHER_GROUP;
    const servicesInGroup = grouped.get(groupName) ?? new Map<string, PricingPackageRow[]>();
    servicesInGroup.set(serviceName, []);
    grouped.set(groupName, servicesInGroup);
  }

  const groupRank = (name: string) => categoryByName.get(name.toLowerCase())?.sort_order ?? Number.MAX_SAFE_INTEGER;
  const serviceRank = (name: string) => serviceByName.get(name.toLowerCase())?.sort_order ?? Number.MAX_SAFE_INTEGER;

  return Array.from(grouped.entries())
    .sort(([a], [b]) => groupRank(a) - groupRank(b))
    .map(([groupName, servicesInGroup]) => ({
      id: slugify(groupName),
      name: groupName,
      services: Array.from(servicesInGroup.entries())
        .sort(([a], [b]) => serviceRank(a) - serviceRank(b))
        .map(([serviceName, rows]): ServicePricing => ({
          id: slugify(serviceName),
          name: serviceName,
          description:
            serviceByName.get(serviceName.toLowerCase())?.description ||
            rows.find((row) => row.description)?.description ||
            `Silver, Gold and Platinum ${serviceName.toLowerCase()} packages.`,
          tiers:
            rows.length > 0
              ? [...rows]
                  .sort(
                    (a, b) =>
                      (TIER_RANK[a.tier] ?? 9) - (TIER_RANK[b.tier] ?? 9) ||
                      (a.sort_order ?? 0) - (b.sort_order ?? 0),
                  )
                  .map(toTier)
              : [
                  toRequestTier(
                    services.find((service) => service.name.toLowerCase() === serviceName.toLowerCase()) ?? {
                      name: serviceName,
                      description: null,
                      starting_price: null,
                      sort_order: null,
                      category_id: null,
                    },
                  ),
                ],
        })),
    }));
}
