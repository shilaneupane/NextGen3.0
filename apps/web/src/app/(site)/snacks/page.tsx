import { SnacksView } from '@/features/snacks/components/snacks-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Snacks' };

export default function Page() {
  return (
    <Suspense>
      <SnacksView />
    </Suspense>
  );
}
