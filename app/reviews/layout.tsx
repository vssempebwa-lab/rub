import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Client Reviews | Rub Shoots Photography',
  description: 'Read reviews from Rub Shoots Photography clients, and share your own experience.',
};

export default function ReviewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
