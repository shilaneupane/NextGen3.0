'use client';

import { PageTitle } from '@/components/layouts/page-title';
import { ErrorState, Skeleton } from '@/components/ui/misc';
import { CinemaCard } from '@/features/cinemas/components/cinema-card';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { pluralize } from '@/lib/utils';

export function CinemasView() {
  const { data: cinemas, error, refetch } = useCinemas();
  return (
    <>
      <PageTitle title="Our cinemas" />
      <div className="container-page mt-7">
        {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
        {!cinemas && !error ? <Skeleton className="h-90" aria-busy /> : null}
        <ul className="grid gap-x-6 gap-y-10 md:grid-cols-3">
          {cinemas?.map((cinema) => (
            <li key={cinema.id}>
              <CinemaCard
                cinema={cinema}
                details={`${pluralize(cinema.screens.length, 'screen')}. ${cinema.amenities.join(', ')}.`}
              />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
