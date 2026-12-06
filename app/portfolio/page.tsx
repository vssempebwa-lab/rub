'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Grid3X3, LayoutList, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MarketingPage } from '@/components/layout/marketing-page';
import { PageHero } from '@/components/layout/page-hero';
import { supabase } from '@/lib/supabase';
import { PUBLIC_EVENT_COLUMNS } from '@/lib/event-columns';
import { useWebsiteContent } from '@/features/website/hooks/use-website-content';

interface Event {
  id: string;
  name: string;
  cover_image_url: string | null;
  event_date: string | null;
  location: string | null;
  gallery_url: string | null;
  category_id: string | null;
  status: string;
  is_public: boolean;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function PortfolioPage() {
  const { content } = useWebsiteContent();
  const { portfolio } = content;
  const [events, setEvents] = useState<Event[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [{ data: catData }, { data: eventData }] = await Promise.all([
      supabase.from('categories').select('id, name, slug').order('sort_order'),
      supabase.from('events').select(PUBLIC_EVENT_COLUMNS).eq('status', 'active').eq('is_public', true).order('created_at', { ascending: false }),
    ]);
    if (catData) setCategories(catData);
    if (eventData) setEvents(eventData);
  }

  const filteredEvents = activeCategory === 'all'
    ? events
    : events.filter(e => {
        const cat = categories.find(c => c.id === e.category_id);
        return cat?.slug === activeCategory;
      });

  return (
    <MarketingPage>

      {/* Hero */}
      <PageHero
        eyebrow="Our work"
        title={portfolio.hero.title}
        subtitle={portfolio.hero.subtitle}
        imageUrl="https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=1920"
        imageAlt="Portfolio"
      />

      {/* Filter Bar */}
      <section className="py-8 border-b sticky top-0 bg-background/95 backdrop-blur-sm z-30">
        <div className="page-container">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2 justify-center">
              <button
                onClick={() => setActiveCategory('all')}
                className={`pill ${activeCategory === 'all' ? 'pill-active' : ''}`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`pill ${activeCategory === cat.slug ? 'pill-active' : ''}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 rounded-full transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
              >
                <Grid3X3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 rounded-full transition-colors ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="py-12">
        <div className="page-container">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <Link key={event.id} href={`/gallery/${event.gallery_url || event.id}`} className="group block">
                  <div className="relative aspect-[3/2] rounded-2xl overflow-hidden mb-4">
                    <Image
                      src={event.cover_image_url || 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=800'}
                      alt={event.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-white font-medium flex items-center gap-2">
                        View Gallery <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                  <h3 className="font-semibold group-hover:text-primary transition-colors">{event.name}</h3>
                  {event.event_date && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {new Date(event.event_date).toLocaleDateString()}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredEvents.map((event) => (
                <Link key={event.id} href={`/gallery/${event.gallery_url || event.id}`} className="group flex flex-col md:flex-row gap-6 surface-card surface-card-hover overflow-hidden">
                  <div className="relative aspect-[16/9] md:aspect-[3/2] md:w-80 flex-shrink-0 overflow-hidden">
                    <Image
                      src={event.cover_image_url || 'https://images.pexels.com/photos/1024993/pexels-photo-1024993.jpeg?auto=compress&cs=tinysrgb&w=800'}
                      alt={event.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 flex flex-col justify-center">
                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors mb-2">{event.name}</h3>
                    {event.location && <p className="text-sm text-muted-foreground mb-1">{event.location}</p>}
                    {event.event_date && <p className="text-sm text-muted-foreground">{new Date(event.event_date).toLocaleDateString()}</p>}
                    <div className="mt-4">
                      <span className="text-sm text-primary font-medium flex items-center gap-1">
                        View Gallery <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {filteredEvents.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No galleries available yet. Check back soon!</p>
            </div>
          )}
        </div>
      </section>
    </MarketingPage>
  );
}
