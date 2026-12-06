import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact | Rub Shoots Photography',
  description: 'Get in touch with Rub Shoots Photography by phone, WhatsApp or email to book your session.',
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
