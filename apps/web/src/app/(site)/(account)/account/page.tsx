import { AccountView } from '@/features/users/components/account-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'My account' };

export default function Page() {
  return (
    <Suspense>
      <AccountView />
    </Suspense>
  );
}
