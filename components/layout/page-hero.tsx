import Image from 'next/image';
import type { ReactNode } from 'react';

type PageHeroProps = {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** With an image the hero is a rounded photo panel; without one it is a clean text header. */
  imageUrl?: string;
  imageAlt?: string;
  children?: ReactNode;
};

/** Shared top-of-page hero for the public site's inner pages. */
export function PageHero({ eyebrow, title, subtitle, imageUrl, imageAlt = '', children }: PageHeroProps) {
  if (imageUrl) {
    return (
      <section className="page-container pt-4 sm:pt-6">
        <div className="relative flex min-h-[26rem] items-end overflow-hidden rounded-[2rem] sm:min-h-[30rem] lg:min-h-[34rem]">
          <Image src={imageUrl} alt={imageAlt} fill priority className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/20" />
          <div className="relative z-10 max-w-3xl px-6 pb-10 text-white sm:px-12 sm:pb-14">
            {eyebrow && <span className="eyebrow eyebrow-light reveal">{eyebrow}</span>}
            <h1 className="font-display reveal reveal-delay-1 mt-5 text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h1>
            {subtitle && (
              <p className="reveal reveal-delay-2 mt-5 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">{subtitle}</p>
            )}
            {children && <div className="reveal reveal-delay-3 mt-8">{children}</div>}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="page-container relative pb-16 pt-16 sm:pb-20 sm:pt-24">
        {eyebrow && <span className="eyebrow reveal">{eyebrow}</span>}
        <h1 className="font-display reveal reveal-delay-1 mt-5 max-w-4xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">{title}</h1>
        {subtitle && (
          <p className="reveal reveal-delay-2 mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">{subtitle}</p>
        )}
        {children && <div className="reveal reveal-delay-3 mt-8">{children}</div>}
      </div>
    </section>
  );
}
