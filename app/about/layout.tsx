import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us | Rub Shoots Photography',
  description: 'The story behind Rub Shoots Photography: two decades of capturing weddings, portraits and life\'s moments across Uganda.',
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
