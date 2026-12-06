'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Inbox, Mail, Package, Phone, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { WhatsAppIcon } from '@/components/icons/whatsapp-icon';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import type { Database } from '@/types/database';

export type Booking = Database['public']['Tables']['bookings']['Row'];
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export const BOOKING_STATUSES: { value: BookingStatus; label: string; className: string }[] = [
  { value: 'pending', label: 'New', className: 'bg-amber-100 text-amber-800 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30' },
  { value: 'confirmed', label: 'Confirmed', className: 'bg-sky-100 text-sky-800 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30' },
  { value: 'completed', label: 'Completed', className: 'bg-emerald-100 text-emerald-800 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30' },
  { value: 'cancelled', label: 'Cancelled', className: 'bg-muted text-muted-foreground ring-border' },
];

const statusMeta = (status: string) => BOOKING_STATUSES.find((s) => s.value === status) ?? BOOKING_STATUSES[0];

const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

function relativeTime(iso: string | null) {
  if (!iso) return '';
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return dateFormatter.format(new Date(iso));
}

/** Local numbers such as 0705 500291 become 256705500291 so WhatsApp links work. */
function whatsappFor(phone: string | null, name: string) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  const international = digits.length === 10 && digits.startsWith('0') ? `256${digits.slice(1)}` : digits;
  return buildWhatsAppUrl(international, `Hello ${name.split(' ')[0]}, thank you for your booking request with Rub Shoots Photography.`);
}

export function StatusBadge({ status }: { status: string }) {
  const meta = statusMeta(status);
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.className}`}>
      {meta.label}
    </span>
  );
}

type BookingRequestsProps = {
  /** Show only the newest N requests (overview card). */
  limit?: number;
  /** Search box and status filter (full Bookings page). */
  showFilters?: boolean;
  /** Lets a parent refresh its counts after a status change. */
  onChange?: () => void;
};

export function BookingRequests({ limit, showFilters = false, onChange }: BookingRequestsProps) {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    let request = supabase.from('bookings').select('*').order('created_at', { ascending: false });
    if (limit) request = request.limit(limit);
    const { data, error: loadError } = await request;
    if (loadError) {
      setError(loadError.message);
      setBookings([]);
      return;
    }
    setBookings(data as Booking[]);
  }, [limit]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(booking: Booking, status: BookingStatus) {
    const previous = bookings;
    setBookings((rows) => rows?.map((row) => (row.id === booking.id ? { ...row, status } : row)) ?? rows);
    const { error: updateError } = await supabase.from('bookings').update({ status }).eq('id', booking.id);
    if (updateError) {
      setBookings(previous);
      toast({ title: 'Could not update booking', description: updateError.message, variant: 'destructive' });
      return;
    }
    toast({ title: `Marked as ${statusMeta(status).label.toLowerCase()}`, description: booking.client_name });
    onChange?.();
  }

  const counts = useMemo(() => {
    const result: Record<string, number> = { all: bookings?.length ?? 0 };
    for (const b of bookings ?? []) result[b.status] = (result[b.status] ?? 0) + 1;
    return result;
  }, [bookings]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (bookings ?? []).filter((b) => {
      if (filter !== 'all' && b.status !== filter) return false;
      if (!needle) return true;
      return [b.client_name, b.client_email, b.client_phone, b.package_name, b.event_type, b.message]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(needle));
    });
  }, [bookings, filter, query]);

  return (
    <div>
      {showFilters && (
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by status">
            {[{ value: 'all' as const, label: 'All' }, ...BOOKING_STATUSES].map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === option.value ? 'bg-[#041d4c] text-white' : 'bg-muted text-muted-foreground hover:text-foreground'
                }`}
              >
                {option.label}
                <span className={`ml-1.5 ${filter === option.value ? 'text-white/60' : 'text-muted-foreground/70'}`}>
                  {counts[option.value] ?? 0}
                </span>
              </button>
            ))}
          </div>
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, package…"
              className="h-9 rounded-full pl-9"
              aria-label="Search bookings"
            />
          </div>
        </div>
      )}

      {bookings === null ? (
        <div className="divide-y">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-40 animate-pulse rounded bg-muted" />
                <div className="h-3 w-64 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="p-6 text-sm text-destructive">Could not load bookings: {error}</p>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <Inbox className="h-5 w-5 text-muted-foreground" />
          </span>
          <p className="font-medium">{bookings.length ? 'No bookings match' : 'No booking requests yet'}</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            {bookings.length
              ? 'Try another status or search.'
              : 'Requests from the website’s booking form and contact page will appear here.'}
          </p>
        </div>
      ) : (
        <ul className="divide-y">
          {visible.map((booking) => {
            const whatsapp = whatsappFor(booking.client_phone, booking.client_name);
            return (
              <li key={booking.id} className="grid gap-3 p-4 transition-colors hover:bg-muted/40 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="flex min-w-0 gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#041d4c]/10 text-sm font-semibold text-[#041d4c] dark:bg-white/10 dark:text-white">
                    {booking.client_name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="truncate font-medium">{booking.client_name}</p>
                      <StatusBadge status={booking.status} />
                      <span className="text-xs text-muted-foreground">{relativeTime(booking.created_at)}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5" />
                        {booking.package_name || booking.event_type || 'No package chosen'}
                      </span>
                      {booking.event_date && (
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5" />
                          {dateFormatter.format(new Date(booking.event_date))}
                        </span>
                      )}
                      {booking.client_phone && (
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="h-3.5 w-3.5" />
                          {booking.client_phone}
                        </span>
                      )}
                    </div>
                    {booking.message && <p className="line-clamp-2 text-sm text-muted-foreground">“{booking.message}”</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 md:justify-end">
                  {whatsapp && (
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border text-[#25D366] transition-colors hover:bg-[#25D366]/10"
                      aria-label={`WhatsApp ${booking.client_name}`}
                      title="Reply on WhatsApp"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </a>
                  )}
                  <a
                    href={`mailto:${booking.client_email}?subject=${encodeURIComponent('Your Rub Shoots booking request')}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={`Email ${booking.client_name}`}
                    title={booking.client_email}
                  >
                    <Mail className="h-4 w-4" />
                  </a>
                  <Select value={booking.status} onValueChange={(value) => updateStatus(booking, value as BookingStatus)}>
                    <SelectTrigger className="h-9 w-[8.5rem] rounded-full text-xs" aria-label={`Status for ${booking.client_name}`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BOOKING_STATUSES.map((option) => (
                        <SelectItem key={option.value} value={option.value} className="text-xs">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
