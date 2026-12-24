import { DoorView } from '@/features/bookings/components/door-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Door check' };

export default function Page() {
  return <DoorView />;
}
