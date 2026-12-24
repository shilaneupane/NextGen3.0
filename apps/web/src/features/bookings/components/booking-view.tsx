'use client';

import { HallSkeleton } from '@/components/layouts/page-skeletons';
import { ButtonLink } from '@/components/ui/button';
import { OrderPanel } from '@/features/bookings/components/order-panel';
import { useQuote } from '@/features/bookings/hooks/use-bookings';
import {
  BOOKING_STEPS,
  useOrderDraft,
  type BookingStep
} from '@/features/bookings/hooks/use-order-draft';
import { Certificate } from '@/features/movies/components/certificate';
import { SeatMap } from '@/features/showtimes/components/seat-map';
import { useSeatMap } from '@/features/showtimes/hooks/use-showtimes';
import { FulfilmentChoice } from '@/features/snacks/components/fulfilment-choice';
import { SnackPicker } from '@/features/snacks/components/snack-picker';
import { cn, pluralize } from '@/lib/utils';
import type { Types } from '@/types';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

const STEP_LABELS: Record<BookingStep, string> = {
  seats: 'Seats',
  snacks: 'Snacks'
};

function BookingHall({ map }: { map: Types.SeatMap }) {
  const draft = useOrderDraft(map);
  const { input, step, lostSeats } = draft;
  const { data: quote } = useQuote(input);
  const [previewSeat, setPreviewSeat] = useState(input.seats[0] ?? '');

  return (
    <>
      <header className="container-page border-night-rule flex flex-wrap items-center gap-x-8 gap-y-4 border-b py-4">
        <div className="min-w-0">
          <Link
            href={`/movies/${map.movie.slug}`}
            className="text-haze -ml-1 inline-flex items-center gap-1 hover:text-white"
          >
            <ChevronLeft className="size-4" /> Other times
          </Link>
          <h1 className="heading title-md mt-1 flex flex-wrap items-center gap-x-3">
            {map.movie.title} <Certificate value={map.movie.certificate} />
          </h1>
        </div>
        <nav aria-label="Booking steps" className="sm:ml-auto">
          <ol className="flex flex-wrap items-center gap-1">
            {BOOKING_STEPS.map((name, i) => (
              <li key={name} className="flex items-center gap-1">
                {i ? <ChevronRight aria-hidden className="text-haze size-4" /> : null}
                <button
                  type="button"
                  disabled={!input.seats.length && name !== 'seats'}
                  aria-current={step === name ? 'step' : undefined}
                  onClick={() => draft.goTo(name)}
                  className={cn(
                    'disabled:text-haze/70 h-11 rounded-md px-3 font-medium transition-colors disabled:cursor-not-allowed',
                    step === name ? 'text-ink bg-white' : 'text-white enabled:hover:bg-white/10'
                  )}
                >
                  {STEP_LABELS[name]}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      {map.closedReason || lostSeats.length ? (
        <div className="container-page mt-5">
          <p role="alert" className="bg-gold text-ink rounded-md px-4 py-3 font-medium">
            {map.closedReason ??
              `${pluralize(lostSeats.length, 'seat')} you chose (${lostSeats.join(', ')}) ${lostSeats.length === 1 ? 'has' : 'have'} just been taken.`}
          </p>
        </div>
      ) : null}

      <main
        id="main"
        className="container-page grid gap-x-14 gap-y-10 pt-8 pb-36 lg:grid-cols-[minmax(0,1fr)_21rem] lg:pb-16"
      >
        <div key={step} className="animate-page">
          {step === 'seats' ? (
            <SeatMap
              map={map}
              selected={input.seats}
              onToggle={draft.toggleSeat}
              onPreview={setPreviewSeat}
            />
          ) : (
            <div className="space-y-10">
              <h2 className="heading title-lg">Anything to eat?</h2>
              <SnackPicker
                lines={input.snacks}
                onChange={(snacks) => draft.updateExtras({ snacks })}
              />
              {input.snacks.length ? (
                <FulfilmentChoice
                  value={input.fulfilment}
                  onChange={(fulfilment) => draft.updateExtras({ fulfilment })}
                />
              ) : null}
            </div>
          )}
        </div>
        <OrderPanel map={map} draft={draft} quote={quote} previewSeat={previewSeat} />
      </main>
    </>
  );
}

export function BookingView({ showtimeId }: { showtimeId: string }) {
  const { data: map, error } = useSeatMap(showtimeId);
  return (
    <div className="in-the-dark bg-night min-h-dvh text-white">
      {map ? (
        <BookingHall key={showtimeId} map={map} />
      ) : error ? (
        <main id="main" className="container-page py-20">
          <h1 className="heading title-lg">This show is not on sale</h1>
          <p className="text-haze mt-4 text-lg">{error.message}</p>
          <ButtonLink href="/movies" variant="light" className="mt-8">
            See all films
          </ButtonLink>
        </main>
      ) : (
        <HallSkeleton />
      )}
    </div>
  );
}
