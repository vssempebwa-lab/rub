'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getDashboardPath } from '@/features/auth/utils/dashboard-path';
import type { UserRole } from '@/types';

/** Renders children only for the given roles; sends anyone else to their own dashboard. */
export function RoleGate({ allow, children }: { allow: UserRole[]; children: ReactNode }) {
  const router = useRouter();
  const { loading, role } = useAuth({ redirectTo: '/login' });
  const allowed = allow.includes(role as UserRole);

  useEffect(() => {
    if (!loading && !allowed) {
      router.replace(getDashboardPath(role));
    }
  }, [loading, allowed, role, router]);

  if (loading || !allowed) {
    return (
      <div className="flex min-h-[240px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
