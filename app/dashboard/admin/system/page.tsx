'use client';

import { useAuth } from '@/features/auth/hooks/use-auth';
import { AdminAccessRequired, AdminLoading } from '@/features/admin/components/admin-guard';
import { AdminSiteCustomizationPanel } from '@/features/website/components/admin-site-customization-panel';

export default function AdminSystemPage() {
  const { loading, role, profile } = useAuth({ redirectTo: '/admin/login' });

  if (loading) return <AdminLoading />;
  if (role !== 'admin') return <AdminAccessRequired />;

  return <AdminSiteCustomizationPanel userId={profile?.id ?? ''} />;
}
