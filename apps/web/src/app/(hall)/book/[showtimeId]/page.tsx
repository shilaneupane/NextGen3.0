import { HallSkeleton } from '@/components/layouts/page-skeletons';
import { BookingView } from '@/features/bookings/components/booking-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Choose your seats', robots: { index: false } };

export default async function BookPage({ params }: { params: Promise<{ showtimeId: string }> }) {
  const { showtimeId } = await params;
  return (
    <Suspense fallback={<HallSkeleton />}>
      <BookingView showtimeId={showtimeId} />
    </Suspense>
  );
}
