import type { Metadata } from 'next';
import { AdminLoginForm } from './admin-login-form';
import { AdminAuthShell } from '../admin-auth-shell';

export const metadata: Metadata = {
  title: 'Admin sign in | Rub Shoots Photography',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLoginPage() {
  return (
    <AdminAuthShell>
      <AdminLoginForm />
    </AdminAuthShell>
  );
}
