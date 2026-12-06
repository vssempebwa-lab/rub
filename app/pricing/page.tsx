import type { Metadata } from 'next';
import { MarketingPage } from '@/components/layout/marketing-page';
import { PricingSection } from '@/components/pricing/pricing-section';

export const metadata: Metadata = {
  title: 'Pricing | Rub Shoots Photography',
  description: 'Event coverage packages and photoshoot pricing from Rub Shoots Photography.',
};

export default function PricingPage() {
  return (
    <MarketingPage>
      <PricingSection />
    </MarketingPage>
  );
}
