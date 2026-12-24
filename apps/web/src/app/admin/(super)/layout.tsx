import { RequireRole } from '@/components/auth/require-role';
import type { ReactNode } from 'react';

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  return <RequireRole role="superadmin">{children}</RequireRole>;
}
