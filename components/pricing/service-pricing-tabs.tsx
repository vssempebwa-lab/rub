'use client';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { packageValue } from '@/components/booking/package-select';
import type { ServicePricing } from '@/lib/pricing-data';
import { PricingCard } from './pricing-card';

type ServicePricingTabsProps = {
  services: readonly ServicePricing[];
  value: string;
  onValueChange: (serviceId: string) => void;
};

/** The services inside one group, each showing its Silver, Gold and Platinum packages. */
export function ServicePricingTabs({ services, value, onValueChange }: ServicePricingTabsProps) {
  if (services.length === 0) return null;

  return (
    <Tabs value={value} onValueChange={onValueChange} className="w-full">
      {services.length > 1 && (
        <div className="flex justify-center">
          <TabsList className="h-auto flex-wrap justify-center rounded-3xl bg-muted p-1 sm:rounded-full">
            {services.map((service) => (
              <TabsTrigger
                key={service.id}
                value={service.id}
                className="rounded-full px-4 py-2 data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-soft"
              >
                {service.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
      )}

      {services.map((service) => (
        <TabsContent key={service.id} value={service.id} className="mt-10">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h3 className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
              {service.name} Packages
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
            {service.tiers.map((tier) => (
              <PricingCard
                key={`${service.id}-${tier.tier}-${tier.name}`}
                packageItem={tier}
                eyebrow={tier.tier}
                featured={tier.isFeatured}
                bookingPackage={packageValue(service.name, tier.name)}
              />
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
