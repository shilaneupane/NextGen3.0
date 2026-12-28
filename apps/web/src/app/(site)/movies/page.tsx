import { Hydrated } from '@/components/layouts/hydrated';
import { MoviesView } from '@/features/movies/components/movies-view';
import { fetchMovies, moviesKey } from '@/features/movies/hooks/use-movies';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Films' };
export const revalidate = 60;

export default function Page() {
  return (
    <Hydrated
      queries={[{ queryKey: moviesKey('public'), queryFn: () => fetchMovies({}, 'public') }]}
    >
      <Suspense>
        <MoviesView />
      </Suspense>
    </Hydrated>
  );
}
