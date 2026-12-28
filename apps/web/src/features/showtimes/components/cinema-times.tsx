'use client';

import { Button } from '@/components/ui/button';
import { ErrorState, Skeleton } from '@/components/ui/misc';
import { Certificate } from '@/features/movies/components/certificate';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { DayStrip } from '@/features/showtimes/components/day-strip';
import { TimeLink } from '@/features/showtimes/components/time-link';
import { useShowtimes } from '@/features/showtimes/hooks/use-showtimes';
import { useBookingDays } from '@/hooks/use-booking-days';
import { useMyCinema } from '@/hooks/use-my-cinema';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { formatRuntime } from '@repo/shared';
import Link from 'next/link';

type Group = {
  key: string;
  title: string;
  href: string;
  first: Types.Showtime;
  showtimes: Types.Showtime[];
};

const groupShowtimes = (showtimes: Types.Showtime[], by: 'cinema' | 'movie') => {
  const groups = new Map<string, Group>();
  for (const showtime of showtimes) {
    const key = by === 'cinema' ? showtime.cinemaId : showtime.movieId;
    const group = groups.get(key) ?? {
      key,
      title: by === 'cinema' ? showtime.cinemaName : showtime.movieTitle,
      href: by === 'cinema' ? `/cinemas/${showtime.cinemaSlug}` : `/movies/${showtime.movieSlug}`,
      first: showtime,
      showtimes: []
    };
    group.showtimes.push(showtime);
    groups.set(key, group);
  }
  return [...groups.values()];
};

/** A day's times for one film grouped by cinema, or for one cinema grouped by film. */
export function CinemaTimes({
  movieId,
  cinemaId,
  day,
  onDayChange
}: {
  movieId?: string;
  cinemaId?: string;
  day: string;
  onDayChange: (day: string) => void;
}) {
  const days = useBookingDays();
  const {
    data: showtimes,
    error,
    refetch
  } = useShowtimes({ movieId, cinemaId, day }, Boolean(day));
  const nextDay = days[days.indexOf(day) + 1];
  const [myCinema] = useMyCinema();
  const groups = groupShowtimes(showtimes ?? [], movieId ? 'cinema' : 'movie').sort(
    (a, b) => Number(b.first.cinemaSlug === myCinema) - Number(a.first.cinemaSlug === myCinema)
  );
  return (
    <>
      <DayStrip value={day} onChange={onDayChange} />
      <div className="mt-6" aria-live="polite">
        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : !showtimes ? (
          <div className="space-y-4" aria-busy>
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : showtimes.length ? (
          <ul className="space-y-4">
            {groups.map((group) => (
              <li
                key={group.key}
                className={cn(
                  'card grid gap-x-6 gap-y-4 p-4 sm:p-5',
                  movieId
                    ? 'md:grid-cols-[16rem_1fr] md:gap-x-10'
                    : 'grid-cols-[5.5rem_minmax(0,1fr)] sm:grid-cols-[7rem_minmax(0,1fr)]'
                )}
              >
                {movieId ? null : (
                  <Link
                    href={group.href}
                    tabIndex={-1}
                    aria-hidden
                    className="group row-span-2 block self-start"
                  >
                    <FilmPoster film={group.first.moviePoster} sizes="112px" />
                  </Link>
                )}
                <div>
                  <h3 className="text-lg font-semibold">
                    <Link
                      href={group.href}
                      className="hover:text-red underline-offset-4 hover:underline"
                    >
                      {group.title}
                    </Link>
                  </h3>
                  <p className="text-ink-soft mt-1 flex items-center gap-2.5">
                    {movieId ? (
                      group.first.cinemaCity
                    ) : (
                      <>
                        <Certificate value={group.first.movieCertificate} />
                        {formatRuntime(group.first.durationMinutes)}
                      </>
                    )}
                  </p>
                </div>
                <ul className="flex flex-wrap gap-2.5">
                  {group.showtimes.map((showtime) => (
                    <li key={showtime.id}>
                      <TimeLink showtime={showtime} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        ) : (
          <div className="panel flex flex-wrap items-center gap-x-6 gap-y-3 p-6">
            <p className="text-lg">No more shows on this day.</p>
            {nextDay ? (
              <Button variant="outline" onClick={() => onDayChange(nextDay)}>
                See the next day
              </Button>
            ) : null}
          </div>
        )}
      </div>
    </>
  );
}
