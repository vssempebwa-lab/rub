'use client';

import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchPublicPricing } from '@/features/website/api/pricing';
import { fallbackPricingGroups, type PricingGroup } from '@/lib/pricing-data';
import { ServicePricingTabs } from './service-pricing-tabs';

export function PricingSection() {
  const [groups, setGroups] = useState<PricingGroup[]>([...fallbackPricingGroups]);
  const [activeGroup, setActiveGroup] = useState(fallbackPricingGroups[0]?.id ?? '');
  // The service shown in each group, so switching groups and back keeps the visitor's place.
  const [activeService, setActiveService] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchPublicPricing().then((loaded) => {
      setGroups(loaded);
      // /pricing?service=wedding (from the Services page) opens straight on that service.
      const wanted = new URLSearchParams(window.location.search).get('service');
      const match = wanted
        ? loaded.find((group) => group.services.some((service) => service.id === wanted))
        : undefined;
      if (match && wanted) {
        setActiveGroup(match.id);
        setActiveService({ [match.id]: wanted });
      } else if (!loaded.some((group) => group.id === activeGroup)) {
        setActiveGroup(loaded[0]?.id ?? '');
      }
    });
    // Runs once on load; activeGroup here is only the initial fallback value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="bg-background py-16 sm:py-20 lg:py-24">
      <div className="page-container">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">Rub Shoots Photography</p>
          <h1 className="mt-3 font-[family-name:var(--font-playfair)] text-4xl font-bold tracking-normal text-foreground sm:text-5xl">
            Photography pricing for moments that matter
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
            Choose your service, then pick the Silver, Gold or Platinum package that fits your day.
          </p>
        </div>

        {groups.length > 0 && (
          <Tabs value={activeGroup} onValueChange={setActiveGroup} className="mt-10 w-full">
            <div className="flex justify-center">
              <TabsList className="h-auto flex-wrap justify-center rounded-3xl bg-muted p-1 sm:rounded-full">
                {groups.map((group) => (
                  <TabsTrigger
                    key={group.id}
                    value={group.id}
                    className="rounded-full px-5 py-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-soft"
                  >
                    {group.name}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            {groups.map((group) => (
              <TabsContent key={group.id} value={group.id} className="mt-6">
                <ServicePricingTabs
                  services={group.services}
                  value={activeService[group.id] ?? group.services[0]?.id ?? ''}
                  onValueChange={(serviceId) => setActiveService((current) => ({ ...current, [group.id]: serviceId }))}
                />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </section>
  );
}
