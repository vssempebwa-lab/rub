'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, LogIn, Menu, X } from 'lucide-react';
import { useWebsiteContent } from '@/features/website/hooks/use-website-content';
import { defaultSiteSettings, fetchSiteSettings } from '@/features/website/site-settings';
import { useSession } from '@/features/auth/hooks/use-session';
import { getDashboardPath } from '@/features/auth/utils/dashboard-path';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Team', href: '/team' },
  { label: 'Services', href: '/services' },
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'Contact', href: '/contact' },
];

type SiteHeaderProps = {
  fixed?: boolean;
  showNav?: boolean;
  extraActions?: React.ReactNode;
};

export function SiteHeader({ fixed = false, showNav = true, extraActions }: SiteHeaderProps) {
  const pathname = usePathname();
  const { business } = useWebsiteContent();
  const [settings, setSettings] = useState(defaultSiteSettings);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, role } = useSession();
  // Signed-in users go straight to their own workspace; everyone else to the sign-in page.
  const portalHref = isAuthenticated ? getDashboardPath(role) : '/login';

  const closeMobile = () => setMobileMenuOpen(false);
  // The tagline line underneath carries "Photography", so the wordmark stays short and never truncates.
  const wordmark = business.businessName.replace(/\s*photography\s*$/i, '') || business.businessName;
  const logoUrl = settings.branding.logoUrl || '/logo-mark.png';

  useEffect(() => {
    fetchSiteSettings().then(setSettings);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // On the home page the header floats over the dark hero photo until the visitor scrolls.
  const overHero = fixed && !scrolled && !mobileMenuOpen;

  const shellClass = overHero
    ? 'border-transparent bg-transparent text-white'
    : 'border-border/60 bg-background/80 text-foreground shadow-[0_1px_0_hsl(var(--foreground)/0.03)] backdrop-blur-xl';

  const linkClass = (active: boolean) =>
    overHero
      ? `${active ? 'text-white' : 'text-white/75 hover:text-white'}`
      : `${active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`;

  return (
    <header
      className={`${fixed ? 'fixed inset-x-0 top-0 z-50' : 'sticky top-0 z-40'} marketing-header border-b transition-[background-color,border-color,color,box-shadow] duration-300 ${shellClass}`}
    >
      <div className="page-container">
        <div className={`flex items-center justify-between gap-6 transition-[height] duration-300 ${scrolled ? 'h-16' : 'h-20'}`}>
          <Link href="/" aria-label={`${business.businessName} home`} className="group flex min-w-0 items-center gap-3">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt=""
                width={96}
                height={96}
                className={`shrink-0 rounded-full object-contain shadow-[0_2px_10px_rgba(4,29,76,0.25)] transition-[width,height] duration-300 group-hover:shadow-[0_4px_16px_rgba(4,29,76,0.35)] ${
                  scrolled ? 'h-10 w-10' : 'h-12 w-12'
                }`}
                priority={fixed}
              />
            ) : (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Camera className="h-5 w-5 text-primary" />
              </span>
            )}
            <span className="min-w-0 leading-none">
              <span className="font-display block truncate text-xl tracking-tight sm:text-[1.4rem]">{wordmark}</span>
              <span className={`mt-1.5 block truncate text-[10px] font-semibold uppercase tracking-[0.3em] ${overHero ? 'text-white/70' : 'text-muted-foreground'}`}>
                {business.tagline}
              </span>
            </span>
          </Link>

          {showNav && (
            <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-2 text-sm font-medium transition-colors ${linkClass(active)} after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300 ${
                      active ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {showNav && (
              <Link
                href={portalHref}
                className={`hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors lg:inline-flex ${
                  overHero
                    ? 'text-white/80 ring-1 ring-white/30 hover:bg-white/10 hover:text-white'
                    : 'text-muted-foreground ring-1 ring-border hover:text-foreground hover:ring-primary/40'
                }`}
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign in
              </Link>
            )}
            {extraActions && (
              <div className="hidden items-center gap-2 lg:flex [&_button]:rounded-full [&_button]:px-5 [&_button]:shadow-soft">
                {extraActions}
              </div>
            )}
            <button
              type="button"
              className={`-mr-2 rounded-full p-2 transition-colors lg:hidden ${overHero ? 'hover:bg-white/10' : 'hover:bg-muted'}`}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="animate-fade-up border-t bg-background/95 backdrop-blur-xl lg:hidden">
          <div className="page-container space-y-1 py-5">
            {showNav && NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`block rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                  pathname === link.href ? 'bg-primary/10 text-foreground' : 'text-muted-foreground hover:bg-muted'
                }`}
                onClick={closeMobile}
              >
                {link.label}
              </Link>
            ))}
            {showNav && (
              <Link
                href={portalHref}
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-base font-medium text-primary hover:bg-muted"
                onClick={closeMobile}
              >
                <LogIn className="h-4 w-4" />
                Sign in
              </Link>
            )}
            {extraActions && (
              <div className="mt-3 border-t pt-4 [&_button]:w-full [&_button]:rounded-full">{extraActions}</div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export { NAV_LINKS };
