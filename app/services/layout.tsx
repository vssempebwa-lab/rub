import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Services | Rub Shoots Photography',
  description: 'Wedding, portrait, graduation, corporate, fashion and drone photography services from Rub Shoots Photography.',
};

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
