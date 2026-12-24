import { ManageBookingsView } from '@/features/bookings/components/manage-bookings-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Bookings' };

export default function Page() {
  return <ManageBookingsView />;
}
