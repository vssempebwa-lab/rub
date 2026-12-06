'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, LayoutDashboard, LogIn, ArrowUpRight } from 'lucide-react';
import { useSession } from '@/features/auth/hooks/use-session';
import { getDashboardPath } from '@/features/auth/utils/dashboard-path';
import { NAV_LINKS } from '@/components/layout/site-header';
import { useWebsiteContent } from '@/features/website/hooks/use-website-content';
import { SocialLinksBar } from '@/features/website/components/social-links';
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { WhatsAppFab } from '@/components/layout/whatsapp-fab';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function SiteFooter() {
  const { isAuthenticated, role, loading } = useSession();
  const { business } = useWebsiteContent();
  const dashboardPath = getDashboardPath(role);

  const primaryPhone = business.phones[0] ?? '';
  const primaryEmail = business.emails[0] ?? '';
  const location = [
    business.addressLine1,
    business.addressLine2,
    business.city,
    business.country,
  ].filter(Boolean).join(', ');
  const whatsappHref = buildWhatsAppUrl(business.social.whatsapp || primaryPhone);
  const telHref = primaryPhone ? `tel:${primaryPhone.replace(/[^\d+]/g, '')}` : '';

  // Dark footer built from the theme's own foreground/background tokens, so admin colors still apply.
  const muted = 'text-background/60';
  const linkCls = `${muted} transition-colors hover:text-background`;

  return (
    <footer className="marketing-footer relative overflow-hidden bg-foreground text-background">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-primary/25 blur-3xl"
      />
      <div className="page-container relative pt-20 pb-28">
        <div className="mb-16 flex flex-col items-start justify-between gap-8 border-b border-background/10 pb-16 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow">Let&apos;s create together</span>
            <p className="font-display mt-5 text-4xl leading-[1.1] sm:text-5xl">
              Your story deserves to be told beautifully.
            </p>
          </div>
          <Link
            href="/contact"
            className="group inline-flex items-center gap-3 rounded-full bg-primary px-7 py-4 text-sm font-semibold text-primary-foreground shadow-lift transition-transform hover:-translate-y-0.5"
          >
            Start your booking
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image src="/logo-mark.png" alt="" width={112} height={112} className="h-14 w-14 rounded-full" />
              <span className="leading-none">
                <span className="font-display block text-2xl">{business.businessName}</span>
                <span className={`mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.3em] ${muted}`}>{business.tagline}</span>
              </span>
            </Link>
            <p className={`mt-4 max-w-sm text-sm leading-relaxed ${muted}`}>{business.footerDescription}</p>
            <SocialLinksBar
              social={business.social}
              className="mt-6 [&_a]:border-background/15 [&_a]:bg-background/5 [&_a]:text-background"
            />
          </div>

          <div className="md:col-span-2">
            <h4 className={`mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] ${muted}`}>Explore</h4>
            <ul className="space-y-3 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkCls}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h4 className={`mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] ${muted}`}>Visit &amp; contact</h4>
            <ul className="space-y-3.5 text-sm">
              {location && (
                <li className={`flex gap-3 ${muted}`}>
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> <span className="leading-relaxed">{location}</span>
                </li>
              )}
              {primaryPhone && <li className="flex items-center gap-3"><Phone className="h-4 w-4 shrink-0 text-primary" /> <a href={telHref} className={linkCls}>{primaryPhone}</a></li>}
              {primaryEmail && <li className="flex items-center gap-3"><Mail className="h-4 w-4 shrink-0 text-primary" /> <a href={`mailto:${primaryEmail}`} className={`${linkCls} break-all`}>{primaryEmail}</a></li>}
              {whatsappHref && <li className="flex items-center gap-3"><WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" /> <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={linkCls}>Chat on WhatsApp</a></li>}
              {business.footerHours && <li className={`flex items-center gap-3 ${muted}`}><Clock className="h-4 w-4 shrink-0 text-primary" /> {business.footerHours}</li>}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className={`mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] ${muted}`}>For clients</h4>
            <ul className="space-y-3 text-sm">
              {!loading && (
                <li>
                  <Link href={isAuthenticated ? dashboardPath : '/login'} className="inline-flex items-center gap-2 font-medium text-primary transition-opacity hover:opacity-80">
                    {isAuthenticated ? <LayoutDashboard className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                    {isAuthenticated ? 'Your workspace' : 'Client portal'}
                  </Link>
                </li>
              )}
              <li><Link href="/portfolio" className={linkCls}>View galleries</Link></li>
              <li><Link href="/pricing" className={linkCls}>Packages &amp; pricing</Link></li>
            </ul>
          </div>
        </div>

        <div className={`mt-16 flex flex-col items-center justify-between gap-3 border-t border-background/10 pt-8 text-xs sm:flex-row ${muted}`}>
          <p>© {new Date().getFullYear()} {business.footerCopyright || `${business.businessName} Photography. All rights reserved.`}</p>
          <p><Link href="/admin/login" className="underline-offset-4 hover:text-background hover:underline">Admin</Link></p>
        </div>
      </div>
      <WhatsAppFab phone={primaryPhone} whatsappUrl={business.social.whatsapp} />
    </footer>
  );
}
