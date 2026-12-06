import type { ReactNode } from 'react';
import { RoleGate } from '@/features/auth/components/role-gate';

export default function PhotographerWorkspaceLayout({ children }: { children: ReactNode }) {
  return <RoleGate allow={['photographer', 'admin']}>{children}</RoleGate>;
}
