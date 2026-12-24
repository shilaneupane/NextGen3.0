'use client';

import { Button, ButtonLink, buttonVariants } from '@/components/ui/button';
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { isUsable } from '@/features/bookings/components/ticket';
import { useMyBookings, useReleaseHold } from '@/features/bookings/hooks/use-bookings';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { cn, joinWords, pluralize } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, dayAndMonth, dayKey, dayLabel, longDay } from '@repo/shared';
import Link from 'next/link';

function UpcomingTicket({ booking }: { booking: Types.Booking }) {
  return (
    <li>
      <Link
        href={`/tickets/${booking.id}`}
        className="group card card-hover grid grid-cols-[6rem_minmax(0,1fr)] gap-x-5 gap-y-4 p-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-x-7 sm:p-5"
      >
        <FilmPoster film={booking.movie} sizes="112px" />
        <span>
          <span className="heading title-md block">{booking.movie.title}</span>
          <span className="mt-2 block font-semibold">
            {dayLabel(dayKey(booking.startsAt))}, {dayAndMonth(booking.startsAt)} at{' '}
            {clockTime(booking.startsAt)}
          </span>
          <span className="text-ink-soft block">
            {booking.cinema.name}, {booking.screenName}
          </span>
          <span className="text-ink-soft block">
            {joinWords([
              `${booking.seats.length === 1 ? 'Seat' : 'Seats'} ${booking.seats.map((s) => s.seat).join(' ')}`,
              booking.snacks.length > 0 &&
                pluralize(
                  booking.snacks.reduce((n, s) => n + s.qty, 0),
                  'snack'
                )
            ])}
          </span>
        </span>
        <span className={cn(buttonVariants(), 'max-sm:col-span-2')}>Open ticket</span>
      </Link>
    </li>
  );
}

function UnpaidBooking({ booking }: { booking: Types.Booking }) {
  const release = useReleaseHold();
  return (
    <li className="bg-warn-soft flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg p-5">
      <p className="mr-auto">
        <span className="font-semibold">{booking.movie.title}</span>, seats{' '}
        {booking.seats.map((s) => s.seat).join(', ')}. Not paid yet.
      </p>
      <Button
        variant="ghost"
        size="sm"
        disabled={release.isPending}
        onClick={() => release.mutate(booking.id)}
      >
        Let the seats go
      </Button>
      <ButtonLink href={`/pay/${booking.pendingPaymentId}`} size="sm">
        Finish paying
      </ButtonLink>
    </li>
  );
}

const pastLabel = (booking: Types.Booking) => {
  if (booking.status === 'cancelled') return <Badge tone="bad">Cancelled</Badge>;
  return booking.checkedInAt ? <Badge tone="good">Watched</Badge> : <Badge>Finished</Badge>;
};

export function TicketsView() {
  const { data: bookings, error, refetch } = useMyBookings();
  const unpaid = bookings?.filter((b) => b.status === 'pending' && b.pendingPaymentId) ?? [];
  const upcoming = (bookings ?? [])
    .filter(isUsable)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past =
    bookings?.filter((b) => b.status === 'cancelled' || (b.status === 'confirmed' && b.ended)) ??
    [];
  return (
    <div className="container-page max-w-5xl py-8 md:py-10">
      <h1 className="heading title-xl">My tickets</h1>
      <div className="mt-8 space-y-6">
        {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
        {!bookings && !error ? <Skeleton className="h-44" aria-busy /> : null}
        {unpaid.length ? (
          <ul className="space-y-3">
            {unpaid.map((booking) => (
              <UnpaidBooking key={booking.id} booking={booking} />
            ))}
          </ul>
        ) : null}
        {upcoming.length ? (
          <ul className="space-y-4">
            {upcoming.map((booking) => (
              <UpcomingTicket key={booking.id} booking={booking} />
            ))}
          </ul>
        ) : null}
        {bookings && !upcoming.length && !unpaid.length ? (
          <EmptyState
            title="No films booked"
            description="When you book, your ticket and its QR code appear here."
            action={<ButtonLink href="/movies">See what is on</ButtonLink>}
          />
        ) : null}
      </div>
      {past.length ? (
        <section className="mt-16">
          <h2 className="heading title-md">Past bookings</h2>
          <ul className="divide-rule border-rule mt-4 divide-y border-y">
            {past.map((booking) => (
              <li key={booking.id}>
                <Link
                  href={`/tickets/${booking.id}`}
                  className="group grid items-center gap-x-6 gap-y-1 py-4 sm:grid-cols-[1fr_auto_6.5rem]"
                >
                  <span>
                    <span className="font-semibold underline-offset-4 group-hover:underline">
                      {booking.movie.title}
                    </span>
                    <span className="text-ink-soft block">{booking.cinema.name}</span>
                  </span>
                  <span className="text-ink-soft">{longDay(booking.startsAt)}</span>
                  <span className="sm:text-right">{pastLabel(booking)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
