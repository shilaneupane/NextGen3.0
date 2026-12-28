'use client';

import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { useShowtimes } from '@/features/showtimes/hooks/use-showtimes';
import { useBookingDays } from '@/hooks/use-booking-days';
import { useMyCinema } from '@/hooks/use-my-cinema';
import { FORMAT_LABELS } from '@/lib/constants';
import type { Types } from '@/types';
import { clockTime, dayAndMonth, dayLabel, nepalInstant } from '@repo/shared';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';

function Choice({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-haze mb-1 block text-sm font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Cinema, day, film and time in one row, straight to the seats. */
export function QuickBook({ cinemas }: { cinemas: Types.Cinema[] }) {
  const router = useRouter();
  const days = useBookingDays();
  const [myCinema, setMyCinema] = useMyCinema();
  const [pickedDay, setDay] = useState<string | null>(null);
  const [movieId, setMovieId] = useState('');
  const [showtimeId, setShowtimeId] = useState('');
  const cinema = cinemas.find((c) => c.slug === myCinema) ?? cinemas[0];
  const [today = '', tomorrow = ''] = days;
  const { data: showsToday } = useShowtimes(
    { cinemaId: cinema?.id, day: today },
    Boolean(cinema && today)
  );
  const day = pickedDay ?? (showsToday?.length === 0 ? tomorrow : today);
  const { data: showtimes } = useShowtimes({ cinemaId: cinema?.id, day }, Boolean(cinema && day));

  const films = [...new Map(showtimes?.map((s) => [s.movieId, s.movieTitle])).entries()];
  const film = films.some(([id]) => id === movieId) ? movieId : '';
  const times = showtimes?.filter((s) => s.movieId === film && s.seatsLeft > 0) ?? [];
  const time = times.some((s) => s.id === showtimeId) ? showtimeId : '';
  const noShows = showtimes?.length === 0;

  return (
    <section aria-label="Quick book" className="in-the-dark bg-night-2 text-white">
      <form
        className="container-page grid grid-cols-2 items-end gap-3 py-5 lg:grid-cols-[auto_1.3fr_1fr_1.5fr_1.1fr_auto] lg:gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (time) router.push(`/book/${time}`);
        }}
      >
        <h2 className="heading text-xl max-lg:col-span-2 lg:pr-3 lg:pb-2.5">Quick book</h2>
        <Choice id="quick-cinema" label="Cinema">
          <NativeSelect
            id="quick-cinema"
            value={cinema?.slug ?? ''}
            onChange={(e) => setMyCinema(e.target.value)}
          >
            {cinemas.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
        </Choice>
        <Choice id="quick-day" label="Day">
          <NativeSelect id="quick-day" value={day} onChange={(e) => setDay(e.target.value)}>
            {days.map((d) => (
              <option key={d} value={d}>
                {dayLabel(d)}, {dayAndMonth(nepalInstant(d, '12:00'))}
              </option>
            ))}
          </NativeSelect>
        </Choice>
        <Choice id="quick-film" label="Film">
          <NativeSelect
            id="quick-film"
            value={film}
            disabled={!films.length}
            onChange={(e) => {
              setMovieId(e.target.value);
              setShowtimeId('');
            }}
          >
            <option value="">{noShows ? 'No more shows this day' : 'Choose a film'}</option>
            {films.map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </NativeSelect>
        </Choice>
        <Choice id="quick-time" label="Time">
          <NativeSelect
            id="quick-time"
            value={time}
            disabled={!film}
            onChange={(e) => setShowtimeId(e.target.value)}
          >
            <option value="">Choose a time</option>
            {times.map((s) => (
              <option key={s.id} value={s.id}>
                {clockTime(s.startsAt)}, {FORMAT_LABELS[s.format]}
              </option>
            ))}
          </NativeSelect>
        </Choice>
        <Button type="submit" disabled={!time} className="max-lg:col-span-2 lg:px-7">
          Choose seats
        </Button>
      </form>
    </section>
  );
}
