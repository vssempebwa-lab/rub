'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, PenLine, Quote, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MarketingPage } from '@/components/layout/marketing-page';
import { PageHero } from '@/components/layout/page-hero';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import type { Testimonial } from '@/types';

const NO_SERVICE = '__none__';
const dateFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' });

function Stars({ value, className = 'h-4 w-4' }: { value: number; className?: string }) {
  return (
    <span className="flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={`${className} ${i < Math.round(value) ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} />
      ))}
    </span>
  );
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Testimonial[] | null>(null);
  const [services, setServices] = useState<string[]>([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    supabase
      .from('testimonials')
      .select('*')
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .then(({ data }) => setReviews((data as Testimonial[]) ?? []));
    supabase
      .from('services')
      .select('name')
      .order('sort_order')
      .then(({ data }) => setServices((data ?? []).map((row) => row.name)));
  }, []);

  const average = useMemo(() => {
    if (!reviews?.length) return 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  }, [reviews]);

  const reviewedServices = useMemo(
    () => services.filter((name) => reviews?.some((review) => review.service_name === name)),
    [services, reviews],
  );
  const visible = (reviews ?? []).filter((review) => filter === 'all' || review.service_name === filter);

  return (
    <MarketingPage>
      <PageHero
        eyebrow="Kind words"
        title="Client reviews"
        subtitle="What couples, families and companies say about working with Rub Shoots Photography."
      />

      <section className="section-pad">
        <div className="page-container grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          {/* Reviews */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-6 border-b pb-6">
              <div>
                {reviews && reviews.length > 0 ? (
                  <div className="flex items-center gap-4">
                    <span className="font-display text-5xl">{average.toFixed(1)}</span>
                    <div>
                      <Stars value={average} className="h-5 w-5" />
                      <p className="mt-1 text-sm text-muted-foreground">
                        From {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">{reviews ? 'No reviews yet — yours could be the first.' : 'Loading reviews…'}</p>
                )}
              </div>
              <a href="#write-review" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline lg:hidden">
                <PenLine className="h-4 w-4" /> Write a review
              </a>
            </div>

            {reviewedServices.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {['all', ...reviewedServices].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setFilter(name)}
                    className={`pill ${filter === name ? 'pill-active' : ''}`}
                  >
                    {name === 'all' ? 'All reviews' : name}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {reviews === null
                ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-48 animate-pulse rounded-2xl bg-muted" />)
                : visible.map((review) => (
                    <figure key={review.id} className="surface-card flex flex-col p-6">
                      <div className="flex items-center justify-between gap-3">
                        <Stars value={review.rating} />
                        {review.service_name && (
                          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                            {review.service_name}
                          </span>
                        )}
                      </div>
                      <Quote className="mt-4 h-6 w-6 text-primary/25" />
                      <blockquote className="mt-2 flex-1 whitespace-pre-line text-[15px] leading-relaxed text-foreground/85">
                        {review.content}
                      </blockquote>
                      <figcaption className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-display text-primary">
                          {review.client_name.charAt(0).toUpperCase()}
                        </span>
                        <span>
                          <span className="block text-sm font-semibold">{review.client_name}</span>
                          <span className="block text-xs text-muted-foreground">
                            {[review.client_title, dateFormatter.format(new Date(review.created_at))].filter(Boolean).join(' · ')}
                          </span>
                        </span>
                      </figcaption>
                    </figure>
                  ))}
            </div>
          </div>

          {/* Form */}
          <ReviewForm services={services} />
        </div>
      </section>
    </MarketingPage>
  );
}

function ReviewForm({ services }: { services: string[] }) {
  const [form, setForm] = useState({ name: '', title: '', service: '', content: '', website: '' });
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // /reviews?service=Wedding pre-selects the service, once the service list has loaded
  // (the dropdown drops a value it has no option for).
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('service');
    if (wanted && services.includes(wanted)) setForm((current) => (current.service ? current : { ...current, service: wanted }));
  }, [services]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) {
      toast({ title: 'Choose a star rating', description: 'Tap the stars to rate your experience.', variant: 'destructive' });
      return;
    }
    setSending(true);
    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, rating }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        toast({ title: 'Could not send review', description: result.error || 'Please try again.', variant: 'destructive' });
        return;
      }
      setSent(true);
    } finally {
      setSending(false);
    }
  }

  const labels = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

  return (
    <div id="write-review" className="surface-card scroll-mt-24 p-6 sm:p-8 lg:sticky lg:top-28">
      {sent ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <h2 className="font-display mt-4 text-2xl">Thank you!</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your review has been sent. It will appear here once our team has checked it.
          </p>
          <Button
            variant="outline"
            className="mt-6 rounded-full"
            onClick={() => {
              setSent(false);
              setRating(0);
              setForm({ name: '', title: '', service: '', content: '', website: '' });
            }}
          >
            Write another review
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <div>
            <h2 className="font-display text-2xl">Write a review</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tell others about your experience with us.</p>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Your rating</legend>
            <div className="flex items-center gap-3">
              <div className="flex gap-1" onMouseLeave={() => setHovered(0)} role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value > 1 ? 's' : ''}`}
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHovered(value)}
                    className="rounded p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Star className={`h-8 w-8 ${value <= (hovered || rating) ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} />
                  </button>
                ))}
              </div>
              <span className="text-sm text-muted-foreground">{labels[hovered || rating]}</span>
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <label htmlFor="review-service" className="text-sm font-medium">Service</label>
            <Select value={form.service || NO_SERVICE} onValueChange={(value) => setForm({ ...form, service: value === NO_SERVICE ? '' : value })}>
              <SelectTrigger id="review-service">
                <SelectValue placeholder="Which service did you book?" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_SERVICE}>Not sure / other</SelectItem>
                {services.map((name) => (
                  <SelectItem key={name} value={name}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-content" className="text-sm font-medium">Your review</label>
            <Textarea
              id="review-content"
              rows={5}
              required
              minLength={15}
              maxLength={1500}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="How was the shoot, the team and your photos?"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="review-name" className="text-sm font-medium">Your name</label>
              <Input id="review-name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="review-title" className="text-sm font-medium">
                About you <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input id="review-title" maxLength={80} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Bride, Kampala" />
            </div>
          </div>

          {/* Spam trap: hidden from people, often filled in by bots. */}
          <div className="hidden" aria-hidden>
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </label>
          </div>

          <Button type="submit" className="w-full rounded-full" disabled={sending}>
            {sending ? 'Sending…' : 'Send review'}
          </Button>
          <p className="text-center text-xs text-muted-foreground">Reviews appear after a quick check by our team.</p>
        </form>
      )}
    </div>
  );
}
