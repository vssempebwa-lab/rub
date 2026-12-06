import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Portfolio | Rub Shoots Photography',
  description: 'Browse Rub Shoots Photography galleries of weddings, portraits, graduations, events and more.',
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return children;
}
