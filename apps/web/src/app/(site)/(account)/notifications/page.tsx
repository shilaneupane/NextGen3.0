import { NotificationsView } from '@/features/notifications/components/notifications-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Messages' };

export default function Page() {
  return (
    <Suspense>
      <NotificationsView />
    </Suspense>
  );
}
