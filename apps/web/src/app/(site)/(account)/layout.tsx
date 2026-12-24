import { RequireRole } from '@/components/auth/require-role';
import type { ReactNode } from 'react';

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <RequireRole>{children}</RequireRole>;
}
