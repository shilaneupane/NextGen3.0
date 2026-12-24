'use client';

import { Button, ButtonLink } from '@/components/ui/button';
import { EmptyState, Skeleton, Spinner } from '@/components/ui/misc';
import { isUsable } from '@/features/bookings/components/ticket';
import { useBooking, useOrderSnacks } from '@/features/bookings/hooks/use-bookings';
import { usePay } from '@/features/checkout/hooks/use-pay';
import { FulfilmentChoice } from '@/features/snacks/components/fulfilment-choice';
import { SnackPicker } from '@/features/snacks/components/snack-picker';
import { useSnacks } from '@/features/snacks/hooks/use-snacks';
import { linePriceCents } from '@/features/snacks/lib';
import type { Types } from '@/types';
import {
  clockTime,
  dayKey,
  dayLabel,
  formatUsd,
  type Fulfilment,
  type SnackLineInput
} from '@repo/shared';
import { useState } from 'react';

function SnackOrder({ booking }: { booking: Types.Booking }) {
  const { pay, paying } = usePay();
  const { data: snacks = [] } = useSnacks();
  const order = useOrderSnacks(booking.id);
  const [lines, setLines] = useState<SnackLineInput[]>([]);
  const [fulfilment, setFulfilment] = useState<Fulfilment>(booking.fulfilment);
  const total = lines.reduce((sum, line) => {
    const snack = snacks.find((s) => s.id === line.snackId);
    return sum + (snack ? linePriceCents(snack, line.size) * line.qty : 0);
  }, 0);

  return (
    <div className="container-page py-10 md:py-14">
      <h1 className="heading title-xl">Add snacks</h1>
      <p className="text-ink-soft mt-4 text-lg">
        For {booking.movie.title}, {dayLabel(dayKey(booking.startsAt))} at{' '}
        {clockTime(booking.startsAt)}. Seats {booking.seats.map((s) => s.seat).join(', ')}.
      </p>
      <div className="mt-10 space-y-10">
        <SnackPicker lines={lines} onChange={setLines} />
        {lines.length ? <FulfilmentChoice value={fulfilment} onChange={setFulfilment} /> : null}
      </div>
      <div className="border-ink bg-paper sticky bottom-0 mt-10 flex flex-wrap items-center justify-between gap-4 border-t-[3px] py-4 max-md:bottom-16">
        <p>
          <span className="heading tabular text-2xl">{formatUsd(total)}</span>{' '}
          <span className="text-ink-soft">plus tax</span>
        </p>
        <Button
          size="lg"
          disabled={!lines.length || order.isPending || paying}
          onClick={() =>
            order.mutate(
              { snacks: lines, fulfilment },
              { onSuccess: ({ paymentId }) => pay(paymentId) }
            )
          }
        >
          {order.isPending || paying ? <Spinner /> : null}
          Pay
        </Button>
      </div>
    </div>
  );
}

export function AddSnacksView({ id }: { id: string }) {
  const { data: booking, error } = useBooking(id);
  if (booking && isUsable(booking)) return <SnackOrder booking={booking} />;
  if (booking || error) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Snacks cannot be added"
          description={error?.message ?? 'This booking is finished or cancelled.'}
          action={<ButtonLink href="/tickets">See my tickets</ButtonLink>}
        />
      </div>
    );
  }
  return (
    <div className="container-page py-12" aria-busy>
      <Skeleton className="h-130" />
    </div>
  );
}
