import { AddSnacksView } from '@/features/bookings/components/add-snacks-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Add snacks' };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense>
      <AddSnacksView id={id} />
    </Suspense>
  );
}
