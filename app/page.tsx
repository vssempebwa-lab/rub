'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star, ArrowRight, ArrowUpRight, Calendar, Quote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MarketingPage } from '@/components/layout/marketing-page';
import { BookSessionDialog } from '@/components/layout/book-session-dialog';
import { supabase } from '@/lib/supabase';
import { PUBLIC_EVENT_COLUMNS } from '@/lib/event-columns';
import { useWebsiteContent } from '@/features/website/hooks/use-website-content';
import { getIcon } from '@/features/website/utils/icon-map';
import { defaultSiteSettings, fetchSiteSettings } from '@/features/website/site-settings';

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
}

interface Testimonial {
  id: string;
  client_name: string;
  client_title: string | null;
  content: string;
  rating: number;
  image_url: string | null;
}

interface Event {
  id: string;
  name: string;
  cover_image_url: string | null;
  event_date: string | null;
  category_id: string | null;
  gallery_url: string | null;
}

export default function HomePage() {
  const { content } = useWebsiteContent();
  const { home } = content;
  const [settings, setSettings] = useState(defaultSiteSettings);
  const [categories, setCategories] = useState<Category[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [featuredEvents, setFeaturedEvents] = useState<Event[]>([]);

  useEffect(() => {
    loadData();
    fetchSiteSettings().then(setSettings);
  }, []);

  async function loadData() {
    const [{ data: catData }, { data: testData }, { data: eventData }] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('testimonials').select('*').eq('status', 'approved').eq('is_featured', true).order('created_at', { ascending: false }),
      supabase.from('events').select(PUBLIC_EVENT_COLUMNS).eq('status', 'active').eq('is_public', true).order('created_at', { ascending: false }).limit(6),
    ]);
    if (catData) setCategories(catData);
    if (testData) setTestimonials(testData);
    if (eventData) setFeaturedEvents(eventData);
  }

  function getCategoryImageStyle(categoryId: string): React.CSSProperties {
    const imageSettings = settings.serviceCategoryImages[categoryId] ?? {
      imageFit: 'cover',
      imagePosition: 'center',
    };

    return {
      objectFit: imageSettings.imageFit,
      objectPosition: imageSettings.imagePosition,
    };
  }

  const placeholderShots = [2253870, 1024993, 1191710].map(
    (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`,
  );

  return (
    <MarketingPage headerFixed extraActions={settings.featureToggles.bookingInquiryForm ? <BookSessionDialog /> : undefined}>

      {/* Hero */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={home.hero.imageUrl}
            alt="Photography"
            fill
            className="scale-105 object-center"
            style={{
              objectFit: home.hero.imageFit,
              objectPosition: home.hero.imagePosition,
            }}
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        </div>

        <div className="page-container relative z-10 pb-16 pt-32 text-white sm:pb-20 lg:pb-24">
          <div className="max-w-4xl">
            <span className="eyebrow eyebrow-light reveal">{home.hero.badge}</span>
            <h1 className="font-display reveal reveal-delay-1 mt-6 whitespace-pre-line text-5xl leading-[1.02] sm:text-7xl lg:text-[5.5rem]">
              {home.hero.title}
            </h1>
            <p className="reveal reveal-delay-2 mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              {home.hero.subtitle}
            </p>
            <div className="reveal reveal-delay-3 mt-10 flex flex-col gap-3 sm:flex-row">
              {settings.featureToggles.bookingInquiryForm && (
                <BookSessionDialog
                  trigger={
                    <Button size="lg" className="h-12 rounded-full px-8 font-semibold shadow-lift">
                      Book a session <Calendar className="ml-2 h-4 w-4" />
                    </Button>
                  }
                />
              )}
              <Link href="/portfolio">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 w-full rounded-full border-white/40 bg-white/10 px-8 font-semibold text-white backdrop-blur-md hover:bg-white hover:text-neutral-900 sm:w-auto"
                >
                  View portfolio <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-16 hidden items-center gap-3 text-xs uppercase tracking-[0.22em] text-white/50 sm:flex">
            <span className="h-10 w-px bg-white/30" />
            Scroll to explore
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border/60 bg-background">
        <div className="page-container grid grid-cols-2 divide-border/60 md:grid-cols-4 md:divide-x">
          {home.stats.map((stat, i) => {
            const StatIcon = getIcon(stat.icon);
            return (
              <div key={i} className="flex flex-col items-start gap-3 px-2 py-10 md:px-8 md:py-12">
                <StatIcon className="h-5 w-5 text-primary" />
                <div className="font-display text-4xl lg:text-5xl">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Services */}
      <section className="section-pad">
        <div className="page-container">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">What we shoot</span>
              <h2 className="font-display mt-4 text-4xl leading-tight md:text-5xl">{home.servicesSection.title}</h2>
              <p className="mt-4 text-muted-foreground">{home.servicesSection.subtitle}</p>
            </div>
            <Link href="/services" className="group inline-flex items-center gap-2 text-sm font-semibold text-primary">
              All services
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid auto-rows-[15rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-4">
            {categories.slice(0, 7).map((cat, i) => (
              <Link
                key={cat.id}
                href={`/portfolio?category=${cat.slug}`}
                className={`group image-frame block ${i === 0 ? 'sm:col-span-2 sm:row-span-2' : ''} ${i === 3 || i === 6 ? 'lg:col-span-2' : ''}`}
              >
                <Image
                  src={cat.image_url || `https://images.pexels.com/photos/2253870/pexels-photo-2253870.jpeg?auto=compress&cs=tinysrgb&w=900`}
                  alt={cat.name}
                  fill
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                  style={getCategoryImageStyle(cat.id)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
                  <div>
                    <h3 className={`font-display text-white ${i === 0 ? 'text-3xl' : 'text-xl'}`}>{cat.name}</h3>
                    <p className="mt-1 line-clamp-2 max-w-sm text-sm text-white/70">{cat.description}</p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 translate-y-2 items-center justify-center rounded-full bg-white/15 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Work */}
      {settings.featureToggles.publicPortfolioHighlights && (
      <section className="section-pad bg-accent/60">
        <div className="page-container">
          <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="eyebrow">Recent work</span>
              <h2 className="font-display mt-4 text-4xl leading-tight md:text-5xl">{home.projectsSection.title}</h2>
              <p className="mt-4 text-muted-foreground">{home.projectsSection.subtitle}</p>
            </div>
            <Link href="/portfolio" className="group inline-flex items-center gap-2 text-sm font-semibold text-primary">
              View all galleries
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {(featuredEvents.length > 0
              ? featuredEvents.map((event) => ({
                  key: event.id,
                  href: `/gallery/${event.gallery_url || event.id}`,
                  name: event.name,
                  image: event.cover_image_url || placeholderShots[0],
                  date: event.event_date ? new Date(event.event_date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : null,
                }))
              : placeholderShots.map((image, i) => ({ key: `p${i}`, href: '/portfolio', name: 'Beautiful Wedding Moments', image, date: 'Coming soon' }))
            ).map((item, i) => (
              <Link key={item.key} href={item.href} className={`group block ${i % 3 === 1 ? 'lg:translate-y-10' : ''}`}>
                <div className="image-frame aspect-[4/5]">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display text-xl transition-colors group-hover:text-primary">{item.name}</h3>
                    {item.date && (
                      <div className="mt-1.5 flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5" />
                        {item.date}
                      </div>
                    )}
                  </div>
                  <ArrowUpRight className="mt-1 h-5 w-5 text-muted-foreground transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </Link>
            ))}
            {/* Fill an incomplete last row so the grid never looks half-empty. */}
            {featuredEvents.length > 0 && featuredEvents.length % 3 !== 0 && (
              <Link
                href="/portfolio"
                className={`group hidden aspect-[4/5] flex-col justify-between rounded-2xl border border-primary/20 bg-background p-8 transition-colors hover:border-primary/50 lg:flex ${featuredEvents.length % 3 === 1 ? 'lg:translate-y-10' : ''}`}
              >
                <span className="eyebrow">Portfolio</span>
                <div>
                  <p className="font-display text-3xl leading-tight">Explore every gallery we&apos;ve shot</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                    View the full portfolio
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>
      )}

      {/* Testimonials */}
      {settings.featureToggles.homepageTestimonials && testimonials.length > 0 && (
      <section className="section-pad">
        <div className="page-container">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="eyebrow">Kind words</span>
            <h2 className="font-display mt-4 text-4xl leading-tight md:text-5xl">{home.testimonialsSection.title}</h2>
            <p className="mt-4 text-muted-foreground">{home.testimonialsSection.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure key={t.id} className="surface-card surface-card-hover flex flex-col p-8">
                <Quote className="h-8 w-8 text-primary/30" />
                <div className="mt-4 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-foreground/85">
                  {t.content}
                </blockquote>
                <figcaption className="mt-8 flex items-center gap-3 border-t border-border/70 pt-6">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10">
                    <span className="font-display text-primary">{t.client_name.charAt(0)}</span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{t.client_name}</div>
                    <div className="text-xs text-muted-foreground">{t.client_title}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/reviews" className="inline-flex items-center gap-2 rounded-full border px-6 py-3 text-sm font-medium transition-colors hover:bg-muted">
              Read all reviews
            </Link>
            <Link href="/reviews#write-review" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
              Write a review
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* CTA */}
      <section className="pb-20 sm:pb-24 lg:pb-32">
        <div className="page-container">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-16 text-center text-primary-foreground sm:px-12 lg:py-24">
            <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-black/15 blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <h2 className="font-display text-4xl leading-tight md:text-6xl">{home.cta.title}</h2>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-primary-foreground/80">{home.cta.subtitle}</p>
              <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                {settings.featureToggles.bookingInquiryForm && (
                  <BookSessionDialog
                    trigger={
                      <Button size="lg" className="h-12 rounded-full bg-white px-8 font-semibold text-primary hover:bg-white/90">
                        Book now <Calendar className="ml-2 h-4 w-4" />
                      </Button>
                    }
                  />
                )}
                <Link href="/contact">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full rounded-full border-white/40 bg-transparent px-8 font-semibold text-white hover:bg-white/10 hover:text-white sm:w-auto"
                  >
                    Contact us
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MarketingPage>
  );
}
