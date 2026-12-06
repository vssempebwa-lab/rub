'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeDollarSign,
  BriefcaseBusiness,
  CalendarCheck,
  FolderPlus,
  Home,
  Images,
  Inbox,
  Palette,
  Search,
  Upload,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { AdminAccessRequired, AdminLoading } from '@/features/admin/components/admin-guard';
import { BookingRequests } from '@/features/admin/components/booking-requests';
import { supabase } from '@/lib/supabase';

type Stats = { newRequests: number; galleries: number; photos: number; clients: number; pendingReviews: number };
type RecentGallery = { id: string; name: string; event_date: string | null; cover_image_url: string | null; status: string };

const QUICK_ACTIONS: { label: string; description: string; href: string; icon: LucideIcon }[] = [
  { label: 'New event', description: 'Create a client gallery', href: '/dashboard/photographer/events', icon: FolderPlus },
  { label: 'Upload photos', description: 'Add photos to a gallery', href: '/dashboard/photographer/upload', icon: Upload },
  { label: 'Edit pricing', description: 'Silver, Gold & Platinum', href: '/dashboard/admin/system?tab=pricing', icon: BadgeDollarSign },
  { label: 'Edit services', description: 'What appears on Services', href: '/dashboard/admin/system?tab=services', icon: BriefcaseBusiness },
];

const WEBSITE_SHORTCUTS: { label: string; tab: string; icon: LucideIcon }[] = [
  { label: 'Homepage', tab: 'homepage', icon: Home },
  { label: 'Team', tab: 'team', icon: Users },
  { label: 'Colours & branding', tab: 'branding', icon: Palette },
  { label: 'Search & SEO', tab: 'seo', icon: Search },
];

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function AdminDashboardPage() {
  const { loading, role, profile } = useAuth({ redirectTo: '/admin/login' });
  const [stats, setStats] = useState<Stats | null>(null);
  const [galleries, setGalleries] = useState<RecentGallery[] | null>(null);

  const loadStats = useCallback(async () => {
    const count = async (query: PromiseLike<{ count: number | null }>) => (await query).count ?? 0;
    const [newRequests, galleriesCount, photos, clients, pendingReviews] = await Promise.all([
      count(supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
      count(supabase.from('events').select('id', { count: 'exact', head: true }).eq('status', 'active')),
      count(supabase.from('photos').select('id', { count: 'exact', head: true })),
      count(supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'client')),
      count(supabase.from('testimonials').select('id', { count: 'exact', head: true }).eq('status', 'pending')),
    ]);
    setStats({ newRequests, galleries: galleriesCount, photos, clients, pendingReviews });
  }, []);

  useEffect(() => {
    if (role !== 'admin') return;
    loadStats();
    supabase
      .from('events')
      .select('id, name, event_date, cover_image_url, status')
      .order('created_at', { ascending: false })
      .limit(4)
      .then(({ data }) => setGalleries((data as RecentGallery[]) ?? []));
  }, [role, loadStats]);

  if (loading) return <AdminLoading />;
  if (role !== 'admin') return <AdminAccessRequired />;

  const firstName = profile?.full_name?.split(' ')[0];
  const statCards: { label: string; value: number | undefined; hint: string; icon: LucideIcon; href: string; highlight?: boolean }[] = [
    { label: 'New booking requests', value: stats?.newRequests, hint: 'Waiting for a reply', icon: Inbox, href: '/dashboard/admin/bookings', highlight: (stats?.newRequests ?? 0) > 0 },
    { label: 'Active galleries', value: stats?.galleries, hint: 'Open to clients', icon: Images, href: '/dashboard/photographer/galleries' },
    { label: 'Photos delivered', value: stats?.photos, hint: 'Across all galleries', icon: CalendarCheck, href: '/dashboard/photographer/upload' },
    { label: 'Clients', value: stats?.clients, hint: 'With portal accounts', icon: Users, href: '/dashboard/photographer/events' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl bg-[#041d4c] px-6 py-7 text-white sm:px-8">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-[#f6a35c]/20 blur-3xl" aria-hidden />
        <Image
          src="/logo-mark.png"
          alt=""
          width={192}
          height={192}
          className="pointer-events-none absolute -bottom-10 right-6 hidden h-44 w-44 rounded-full opacity-[0.12] sm:block"
          aria-hidden
        />
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#f6a35c]">
            {new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())}
          </p>
          <h2 className="font-display mt-2 text-3xl sm:text-4xl">
            {greeting()}{firstName ? `, ${firstName}` : ''}
          </h2>
          <p className="mt-2 text-sm text-white/70 sm:text-base">
            {stats === null
              ? 'Loading today’s studio overview…'
              : stats.newRequests > 0
                ? `You have ${stats.newRequests} new booking ${stats.newRequests === 1 ? 'request' : 'requests'} waiting for a reply.`
                : 'You’re all caught up on booking requests.'}
          </p>
          {stats && stats.pendingReviews > 0 && (
            <Link
              href="/dashboard/admin/reviews"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              {stats.pendingReviews} new {stats.pendingReviews === 1 ? 'review' : 'reviews'} to approve
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" aria-label="Studio at a glance">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`group rounded-2xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${
              card.highlight ? 'border-[#f6a35c]/60 ring-1 ring-[#f6a35c]/30' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  card.highlight ? 'bg-[#f6a35c]/15 text-[#c2621b]' : 'bg-[#041d4c]/[0.06] text-[#041d4c] dark:bg-white/10 dark:text-white'
                }`}
              >
                <card.icon className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground/0 transition-colors group-hover:text-muted-foreground" />
            </div>
            <p className="mt-4 font-display text-3xl tabular-nums sm:text-4xl">
              {card.value === undefined ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-muted align-middle" /> : card.value.toLocaleString()}
            </p>
            <p className="mt-1 text-sm font-medium">{card.label}</p>
            <p className="text-xs text-muted-foreground">{card.hint}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Booking requests */}
        <section className="overflow-hidden rounded-2xl border bg-card shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between gap-4 border-b px-5 py-4">
            <div>
              <h3 className="font-semibold">Latest booking requests</h3>
              <p className="text-xs text-muted-foreground">From the website booking form and contact page</p>
            </div>
            <Link href="/dashboard/admin/bookings" className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <BookingRequests limit={6} onChange={loadStats} />
        </section>

        <div className="space-y-6">
          {/* Quick actions */}
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold">Quick actions</h3>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              {QUICK_ACTIONS.map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="group rounded-xl border p-3 transition-colors hover:border-primary/40 hover:bg-primary/[0.04]"
                >
                  <action.icon className="h-4 w-4 text-primary" />
                  <p className="mt-2 text-sm font-medium">{action.label}</p>
                  <p className="text-[11px] leading-snug text-muted-foreground">{action.description}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Website */}
          <section className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Website</h3>
              <Link href="/dashboard/admin/system" className="text-xs font-medium text-primary hover:underline">
                All settings
              </Link>
            </div>
            <ul className="mt-3 divide-y">
              {WEBSITE_SHORTCUTS.map((shortcut) => (
                <li key={shortcut.tab}>
                  <Link
                    href={`/dashboard/admin/system?tab=${shortcut.tab}`}
                    className="group flex items-center gap-3 py-2.5 text-sm"
                  >
                    <shortcut.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                    <span className="flex-1 group-hover:text-primary">{shortcut.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Recent galleries */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold">Recent galleries</h3>
          <Link href="/dashboard/photographer/events" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            Manage events <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {galleries === null
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-muted" />)
            : galleries.length === 0
              ? <p className="col-span-full rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">No galleries yet. Create an event to start one.</p>
              : galleries.map((gallery) => (
                  <Link
                    key={gallery.id}
                    href="/dashboard/photographer/galleries"
                    className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-muted"
                  >
                    <GalleryCover src={gallery.cover_image_url} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                      <p className="truncate text-sm font-medium">{gallery.name}</p>
                      <p className="text-xs text-white/70">
                        {gallery.event_date ? dateFormatter.format(new Date(gallery.event_date)) : 'No date'}
                        {gallery.status !== 'active' && ` · ${gallery.status}`}
                      </p>
                    </div>
                  </Link>
                ))}
        </div>
      </section>
    </div>
  );
}

/** Gallery cover that falls back to a branded tile when the image is missing or its link is dead. */
function GalleryCover({ src }: { src: string | null }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#0b2b66] to-[#041d4c]">
        <Image src="/logo-mark.png" alt="" width={96} height={96} className="h-14 w-14 rounded-full opacity-40" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      fill
      onError={() => setFailed(true)}
      className="object-cover transition-transform duration-500 group-hover:scale-105"
    />
  );
}
