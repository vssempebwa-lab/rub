import type { Metadata } from 'next';
import { ResetPasswordForm } from './reset-password-form';
import { AdminAuthShell } from '../admin-auth-shell';

export const metadata: Metadata = {
  title: 'Reset password | Rub Shoots Photography',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ResetPasswordPage() {
  return (
    <AdminAuthShell>
      <ResetPasswordForm />
    </AdminAuthShell>
  );
}
