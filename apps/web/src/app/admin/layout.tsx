import { RequireRole } from '@/components/auth/require-role';
import { AdminShell } from '@/features/admin/components/admin-shell';
import type { Metadata } from 'next';
import { Suspense, type ReactNode } from 'react';

export const metadata: Metadata = {
  title: { default: 'Manage', template: '%s · NextGen staff' },
  robots: { index: false }
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RequireRole role="admin">
      <AdminShell>
        <Suspense>{children}</Suspense>
      </AdminShell>
    </RequireRole>
  );
}
