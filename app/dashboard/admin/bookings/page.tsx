'use client';

import { useAuth } from '@/features/auth/hooks/use-auth';
import { AdminAccessRequired, AdminLoading } from '@/features/admin/components/admin-guard';
import { BookingRequests } from '@/features/admin/components/booking-requests';

export default function AdminBookingsPage() {
  const { loading, role } = useAuth({ redirectTo: '/admin/login' });

  if (loading) return <AdminLoading />;
  if (role !== 'admin') return <AdminAccessRequired />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-3xl">Booking requests</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Every request from the website. Reply on WhatsApp or email, then update its status as the booking moves along.
        </p>
      </div>
      <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <BookingRequests showFilters />
      </section>
    </div>
  );
}
