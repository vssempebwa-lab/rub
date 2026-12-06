'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, EyeOff, Home, MessageSquareQuote, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { AdminAccessRequired, AdminLoading } from '@/features/admin/components/admin-guard';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import type { Testimonial } from '@/types';

type Status = Testimonial['status'];

const TABS: { value: Status; label: string; empty: string }[] = [
  { value: 'pending', label: 'Waiting for approval', empty: 'No new reviews to check.' },
  { value: 'approved', label: 'Published', empty: 'No published reviews yet.' },
  { value: 'hidden', label: 'Hidden', empty: 'No hidden reviews.' },
];

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminReviewsPage() {
  const { loading, role } = useAuth({ redirectTo: '/admin/login' });
  const [reviews, setReviews] = useState<Testimonial[] | null>(null);
  const [tab, setTab] = useState<Status>('pending');
  const [toDelete, setToDelete] = useState<Testimonial | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('testimonials').select('*').order('created_at', { ascending: false });
    if (error) {
      toast({ title: 'Could not load reviews', description: error.message, variant: 'destructive' });
      setReviews([]);
      return;
    }
    setReviews(data as Testimonial[]);
  }, []);

  useEffect(() => {
    if (role === 'admin') load();
  }, [role, load]);

  const counts = useMemo(() => {
    const result: Record<Status, number> = { pending: 0, approved: 0, hidden: 0 };
    for (const review of reviews ?? []) result[review.status] += 1;
    return result;
  }, [reviews]);

  async function update(review: Testimonial, patch: Partial<Testimonial>, message: string) {
    const previous = reviews;
    setReviews((rows) => rows?.map((row) => (row.id === review.id ? { ...row, ...patch } : row)) ?? rows);
    const { error } = await supabase.from('testimonials').update(patch).eq('id', review.id);
    if (error) {
      setReviews(previous);
      toast({ title: 'Could not update review', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: message, description: review.client_name });
  }

  async function confirmDelete() {
    if (!toDelete) return;
    const review = toDelete;
    setToDelete(null);
    const { error } = await supabase.from('testimonials').delete().eq('id', review.id);
    if (error) {
      toast({ title: 'Could not delete review', description: error.message, variant: 'destructive' });
      return;
    }
    setReviews((rows) => rows?.filter((row) => row.id !== review.id) ?? rows);
    toast({ title: 'Review deleted', description: review.client_name });
  }

  if (loading) return <AdminLoading />;
  if (role !== 'admin') return <AdminAccessRequired />;

  const visible = (reviews ?? []).filter((review) => review.status === tab);
  const activeTab = TABS.find((item) => item.value === tab)!;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl">Client reviews</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Reviews sent from the website wait here until you approve them. Published reviews appear on the
            Reviews page; switch on “Homepage” to also show one in the home page’s Kind words section.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="rounded-full">
          <Link href="/reviews" target="_blank">Open Reviews page</Link>
        </Button>
      </div>

      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-wrap gap-1.5 border-b p-4" role="tablist" aria-label="Review status">
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={tab === item.value}
              onClick={() => setTab(item.value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === item.value ? 'bg-[#041d4c] text-white' : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
              <span className={`ml-1.5 ${tab === item.value ? 'text-white/60' : 'text-muted-foreground/70'}`}>{counts[item.value]}</span>
            </button>
          ))}
        </div>

        {reviews === null ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <MessageSquareQuote className="h-5 w-5 text-muted-foreground" />
            </span>
            <p className="font-medium">{activeTab.empty}</p>
            {tab === 'pending' && (
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Share <span className="font-medium text-foreground">your-site/reviews</span> with clients after their shoot to collect reviews.
              </p>
            )}
          </div>
        ) : (
          <ul className="divide-y">
            {visible.map((review) => (
              <li key={review.id} className="grid gap-4 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-[#f6a35c] text-[#f6a35c]' : 'text-muted-foreground/30'}`} />
                      ))}
                    </span>
                    {review.service_name && (
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">{review.service_name}</span>
                    )}
                    {review.is_featured && review.status === 'approved' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#041d4c]/10 px-2.5 py-0.5 text-xs font-medium text-[#041d4c] dark:bg-white/10 dark:text-white">
                        <Home className="h-3 w-3" /> On homepage
                      </span>
                    )}
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/90">{review.content}</p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{review.client_name}</span>
                    {review.client_title && ` · ${review.client_title}`} · {dateFormatter.format(new Date(review.created_at))}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 lg:justify-end">
                  {review.status !== 'approved' && (
                    <Button size="sm" className="rounded-full" onClick={() => update(review, { status: 'approved' }, 'Review published')}>
                      <Check className="mr-1.5 h-4 w-4" /> Approve
                    </Button>
                  )}
                  {review.status === 'approved' && (
                    <Button
                      size="sm"
                      variant={review.is_featured ? 'default' : 'outline'}
                      className="rounded-full"
                      onClick={() =>
                        update(
                          review,
                          { is_featured: !review.is_featured },
                          review.is_featured ? 'Removed from homepage' : 'Now on the homepage',
                        )
                      }
                    >
                      <Home className="mr-1.5 h-4 w-4" /> {review.is_featured ? 'On homepage' : 'Show on homepage'}
                    </Button>
                  )}
                  {review.status !== 'hidden' && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-full"
                      onClick={() => update(review, { status: 'hidden', is_featured: false }, 'Review hidden')}
                    >
                      <EyeOff className="mr-1.5 h-4 w-4" /> Hide
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setToDelete(review)}
                    aria-label={`Delete review from ${review.client_name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AlertDialog open={Boolean(toDelete)} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              The review from {toDelete?.client_name} will be removed permanently. To keep it out of sight but on record, use Hide instead.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
