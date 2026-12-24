'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button, ButtonLink } from '@/components/ui/button';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { CinemaPicker } from '@/features/cinemas/components/cinema-picker';
import { useManagedCinema } from '@/features/cinemas/hooks/use-managed-cinema';
import { DayStrip } from '@/features/showtimes/components/day-strip';
import { useCancelShowtime, useManagedShowtimes } from '@/features/showtimes/hooks/use-showtimes';
import { useBookingDays } from '@/hooks/use-booking-days';
import { FORMAT_LABELS, PLANNER_HOURS } from '@/lib/constants';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import type { Types } from '@/types';
import { clockTime, dayKey, formatUsd, nepalInstant, toDate } from '@repo/shared';
import { Plus } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import type { MouseEvent } from 'react';

const STEP_MINUTES = 15;
const DEFAULT_TIME = '18:00';

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** The day starts at the usual hour, or earlier when a show does. */
const firstHour = (showtimes: Types.Showtime[]) =>
  Math.min(PLANNER_HOURS.from, ...showtimes.map((s) => Number(clockTime(s.startsAt).slice(0, 2))));
const spanMinutes = (from: number) => (PLANNER_HOURS.to - from) * 60;
const share = (minutes: number, from: number) => `${(minutes / spanMinutes(from)) * 100}%`;

function ShowBlock({
  showtime,
  day,
  from
}: {
  showtime: Types.Showtime;
  day: string;
  from: number;
}) {
  const cancel = useCancelShowtime();
  const opening = nepalInstant(day, `${twoDigits(from)}:00`).getTime();
  const offset = (toDate(showtime.startsAt).getTime() - opening) / 60_000;
  const sold = showtime.seatsTotal - showtime.seatsLeft;
  return (
    <Menu>
      <MenuTrigger
        aria-label={`${showtime.movieTitle} at ${clockTime(showtime.startsAt)}, ${sold} of ${showtime.seatsTotal} seats sold`}
        style={{ left: share(offset, from), width: share(showtime.durationMinutes, from) }}
        className="bg-rule hover:bg-ink/35 absolute inset-y-1.5 overflow-hidden rounded-md px-2.5 py-1.5 text-left leading-tight transition-colors"
      >
        <span className="heading tabular block text-2xl">{clockTime(showtime.startsAt)}</span>
        <span className="block truncate text-sm font-semibold">{showtime.movieTitle}</span>
        <span className="block truncate text-sm">
          {sold} of {showtime.seatsTotal}, {formatUsd(showtime.basePriceCents)}
        </span>
        <span
          aria-hidden
          className="bg-ink absolute bottom-0 left-0 h-1.5"
          style={{ width: `${(sold / showtime.seatsTotal) * 100}%` }}
        />
      </MenuTrigger>
      <MenuContent align="start">
        <p className="px-2.5 pt-1.5 pb-2 font-semibold">{showtime.movieTitle}</p>
        <MenuItem onClick={() => dialogHandlers.priceEditor.openWithPayload(showtime)}>
          Change the price
        </MenuItem>
        <MenuItem
          onClick={() =>
            confirmAction({
              title: 'Remove this show?',
              description: `${showtime.movieTitle} at ${clockTime(showtime.startsAt)} on ${showtime.screenName} will no longer be on sale.`,
              confirmLabel: 'Remove show',
              onConfirm: () => cancel.mutateAsync(showtime.id)
            })
          }
        >
          Remove this show
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function ScreenRow({
  screen,
  showtimes,
  day,
  from,
  onAdd
}: {
  screen: Types.Screen;
  showtimes: Types.Showtime[];
  day: string;
  from: number;
  onAdd: (time: string) => void;
}) {
  const addAtPointer = (event: MouseEvent<HTMLDivElement>) => {
    // Clicks inside a show's menu bubble up to here too, and they are not about empty time.
    if (event.target !== event.currentTarget) return;
    const box = event.currentTarget.getBoundingClientRect();
    const minutes = ((event.clientX - box.left) / box.width) * spanMinutes(from);
    const snapped = from * 60 + Math.floor(minutes / STEP_MINUTES) * STEP_MINUTES;
    if (snapped < 24 * 60)
      onAdd(`${twoDigits(Math.floor(snapped / 60))}:${twoDigits(snapped % 60)}`);
  };
  return (
    <div className="border-rule grid grid-cols-[10rem_1fr] border-t">
      <div className="bg-paper sticky left-0 z-10 flex flex-col justify-center gap-1 pr-3">
        <p className="leading-tight font-semibold">{screen.name}</p>
        <p className="text-ink-soft text-sm">{FORMAT_LABELS[screen.format]}</p>
        <Button
          variant="ghost"
          size="sm"
          className="-ml-3 w-fit"
          onClick={() => onAdd(DEFAULT_TIME)}
        >
          <Plus /> Add
          <span className="sr-only"> a show on {screen.name}</span>
        </Button>
      </div>
      <div
        onClick={addAtPointer}
        style={{
          backgroundImage: `repeating-linear-gradient(to right, var(--color-rule) 0 1px, transparent 1px ${share(60, from)})`
        }}
        className="relative h-28 cursor-copy"
      >
        {showtimes.map((showtime) => (
          <ShowBlock key={showtime.id} showtime={showtime} day={day} from={from} />
        ))}
      </div>
    </div>
  );
}

export function PlannerView() {
  const days = useBookingDays();
  const [dayParam, setDay] = useQueryState('day', parseAsString.withDefault(''));
  const day = days.includes(dayParam) ? dayParam : (days[0] ?? dayKey(new Date()));
  const { cinemas, cinema, choose, error, isPending } = useManagedCinema();
  const { data: showtimes = [] } = useManagedShowtimes(
    { cinemaId: cinema?.id, day },
    Boolean(cinema)
  );
  const from = firstHour(showtimes);
  const hours = Array.from({ length: PLANNER_HOURS.to - from }, (_, i) => from + i);

  return (
    <>
      <PageHeader
        title="Showtimes"
        description="Click an empty time to add a film. Click a film to change its price or remove it."
        actions={<CinemaPicker cinemas={cinemas} value={cinema?.slug ?? ''} onChange={choose} />}
      />
      {error ? <ErrorState message={error.message} /> : null}
      {isPending ? <Skeleton className="h-96" aria-busy /> : null}
      {cinema ? (
        <>
          <DayStrip value={day} onChange={(value) => void setDay(value)} />
          {cinema.screens.length ? (
            <div className="relative mt-7 overflow-x-auto">
              <div className="min-w-300">
                <div className="text-ink-soft tabular grid grid-cols-[10rem_1fr] pb-2 text-sm">
                  <span className="bg-paper sticky left-0" />
                  <div className="flex">
                    {hours.map((hour) => (
                      <span key={hour} className="flex-1">
                        {twoDigits(hour % 24)}:00
                      </span>
                    ))}
                  </div>
                </div>
                {cinema.screens.map((screen) => (
                  <ScreenRow
                    key={screen.id}
                    screen={screen}
                    day={day}
                    from={from}
                    showtimes={showtimes.filter((s) => s.screenId === screen.id)}
                    onAdd={(time) =>
                      dialogHandlers.showtimeEditor.openWithPayload({
                        cinema,
                        screenId: screen.id,
                        day,
                        time
                      })
                    }
                  />
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              title="No screens yet"
              description="Add a screen and its seats before planning films."
              className="mt-7"
              action={
                <ButtonLink href={`/admin/screens?cinema=${cinema.slug}`}>Add a screen</ButtonLink>
              }
            />
          )}
        </>
      ) : null}
    </>
  );
}
