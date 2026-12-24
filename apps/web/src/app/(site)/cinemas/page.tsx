import { CinemasView } from '@/features/cinemas/components/cinemas-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Cinemas' };

export default function Page() {
  return (
    <Suspense>
      <CinemasView />
    </Suspense>
  );
}
