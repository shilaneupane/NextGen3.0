import { MoviesView } from '@/features/movies/components/movies-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Films' };

export default function Page() {
  return (
    <Suspense>
      <MoviesView />
    </Suspense>
  );
}
