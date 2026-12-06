import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AdminLoading() {
  return (
    <div className="flex min-h-[320px] items-center justify-center" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    </div>
  );
}

export function AdminAccessRequired() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border bg-card px-6 py-12 text-center shadow-sm">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
        <ShieldAlert className="h-5 w-5 text-destructive" />
      </span>
      <h2 className="text-lg font-semibold">Admin access required</h2>
      <p className="mt-1 text-sm text-muted-foreground">Sign in with an admin account to manage the studio and website.</p>
      <Button asChild className="mt-6 rounded-full">
        <Link href="/admin/login">Go to admin sign in</Link>
      </Button>
    </div>
  );
}
