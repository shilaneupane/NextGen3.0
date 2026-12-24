import { TicketsView } from '@/features/bookings/components/tickets-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'My tickets' };

export default function Page() {
  return (
    <Suspense>
      <TicketsView />
    </Suspense>
  );
}
