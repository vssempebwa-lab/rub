'use client';

import { useEffect, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { fetchPublicPricing } from '@/features/website/api/pricing';
import { currencyCode, fallbackPricingGroups, type PricingGroup } from '@/lib/pricing-data';

export const UNDECIDED_PACKAGE = 'Not sure yet';

export type PackageOption = {
  /** Saved to bookings.package_name, e.g. "Wedding – Gold Package". */
  value: string;
  /** Saved to bookings.event_type: the service name, e.g. "Wedding". */
  eventType: string;
  label: string;
  price: number | null;
};

type PackageGroup = { label: string; options: PackageOption[] };

const priceFormatter = new Intl.NumberFormat('en-UG', {
  style: 'currency',
  currency: currencyCode,
  maximumFractionDigits: 0,
});

export function packageValue(group: string, name: string) {
  return `${group} – ${name}`;
}

// One dropdown section per service, in the same order as the Pricing page.
function buildGroups(pricingGroups: readonly PricingGroup[]): PackageGroup[] {
  return pricingGroups.flatMap((group) =>
    group.services.map((service) => ({
      label: service.name,
      options: service.tiers.map((tier) => ({
        value: packageValue(service.name, tier.name),
        eventType: service.name,
        label: tier.name,
        price: tier.price,
      })),
    })),
  );
}

// Shared across every booking form on the page so the packages are fetched once.
let groupsPromise: Promise<PackageGroup[]> | null = null;

function loadGroups() {
  groupsPromise ??= fetchPublicPricing()
    .then(buildGroups)
    .catch(() => buildGroups(fallbackPricingGroups));
  return groupsPromise;
}

type PackageSelectProps = {
  id?: string;
  value: string;
  onChange: (value: string, option: PackageOption | null) => void;
  required?: boolean;
};

export function PackageSelect({ id, value, onChange, required }: PackageSelectProps) {
  const [groups, setGroups] = useState<PackageGroup[]>(() => buildGroups(fallbackPricingGroups));

  useEffect(() => {
    let active = true;
    loadGroups().then((loaded) => active && setGroups(loaded));
    return () => {
      active = false;
    };
  }, []);

  const options = groups.flatMap((group) => group.options);

  return (
    <Select
      value={value || undefined}
      required={required}
      onValueChange={(next) => onChange(next, options.find((option) => option.value === next) ?? null)}
    >
      <SelectTrigger id={id} aria-label="Package">
        <SelectValue placeholder="Choose a package">{value || undefined}</SelectValue>
      </SelectTrigger>
      <SelectContent className="max-h-80">
        {groups.map((group) => (
          <SelectGroup key={group.label}>
            <SelectLabel className="text-xs uppercase tracking-wider text-muted-foreground">
              {group.label}
            </SelectLabel>
            {group.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
                {option.price !== null && (
                  <span className="text-muted-foreground"> · {priceFormatter.format(option.price)}</span>
                )}
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
        <SelectSeparator />
        <SelectItem value={UNDECIDED_PACKAGE}>Not sure yet – help me choose</SelectItem>
      </SelectContent>
    </Select>
  );
}
