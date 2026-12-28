import { Hydrated } from '@/components/layouts/hydrated';
import { CinemasView } from '@/features/cinemas/components/cinemas-view';
import { fetchCinemas, cinemasKey } from '@/features/cinemas/hooks/use-cinemas';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Cinemas' };
export const revalidate = 60;

export default function Page() {
  return (
    <Hydrated
      queries={[{ queryKey: cinemasKey('public'), queryFn: () => fetchCinemas({}, 'public') }]}
    >
      <Suspense>
        <CinemasView />
      </Suspense>
    </Hydrated>
  );
}
