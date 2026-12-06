import type { ReactNode } from 'react';
import { RoleGate } from '@/features/auth/components/role-gate';

export default function ClientPortalLayout({ children }: { children: ReactNode }) {
  return <RoleGate allow={['client', 'admin']}>{children}</RoleGate>;
}
