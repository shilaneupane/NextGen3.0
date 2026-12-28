'use client';

import { Skeleton } from '@/components/ui/misc';
import { CinemaTimes } from '@/features/showtimes/components/cinema-times';
import { useBookingDays } from '@/hooks/use-booking-days';
import { parseAsString, useQueryState } from 'nuqs';
import { Suspense } from 'react';

type Props = { movieId?: string; cinemaId?: string };

function TimesOfDay(props: Props) {
  const days = useBookingDays();
  const [picked, setDay] = useQueryState('day', parseAsString.withDefault(''));
  const day = days.includes(picked) ? picked : (days[0] ?? '');
  return <CinemaTimes {...props} day={day} onDayChange={(value) => void setDay(value)} />;
}

/** The day is kept in the address, so a link can open the right one. */
export function DayTimes(props: Props) {
  return (
    <Suspense fallback={<Skeleton className="h-48" />}>
      <TimesOfDay {...props} />
    </Suspense>
  );
}
