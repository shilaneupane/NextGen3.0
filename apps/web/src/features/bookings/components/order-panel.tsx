'use client';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/misc';
import { PriceLines } from '@/features/bookings/components/price-lines';
import { PromoField } from '@/features/bookings/components/promo-field';
import { useCreateBooking } from '@/features/bookings/hooks/use-bookings';
import { orderPath, type OrderDraft } from '@/features/bookings/hooks/use-order-draft';
import { usePay } from '@/features/checkout/hooks/use-pay';
import { SeatView } from '@/features/showtimes/components/seat-view';
import { invalidateSeatMap } from '@/features/showtimes/hooks/use-showtimes';
import { useMe } from '@/features/users/hooks/use-me';
import { FORMAT_LABELS } from '@/lib/constants';
import { joinWords, pluralize } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, formatUsd, longDay, parseSeat, seatLabel } from '@repo/shared';
import { useRouter } from 'next/navigation';

const useCheckout = (draft: OrderDraft, quote: Types.Quote | undefined) => {
  const router = useRouter();
  const { data: me, isPending } = useMe();
  const create = useCreateBooking();
  const { pay, paying } = usePay();
  const { step, input } = draft;

  if (!me && !isPending) {
    const back = orderPath(input.showtimeId, input.seats, step);
    return {
      label: 'Sign in to pay',
      run: () => router.push(`/login?next=${encodeURIComponent(back)}`),
      pending: false
    };
  }
  return {
    label: quote && input.seats.length ? `Pay ${formatUsd(quote.breakdown.totalCents)}` : 'Pay',
    run: () =>
      create.mutate(
        { ...input, promoCode: quote?.promo?.code },
        {
          onSuccess: ({ paymentId }) => pay(paymentId),
          onError: () => void invalidateSeatMap()
        }
      ),
    pending: isPending || create.isPending || paying
  };
};

export function OrderPanel({
  map,
  draft,
  quote,
  previewSeat
}: {
  map: Types.SeatMap;
  draft: OrderDraft;
  quote: Types.Quote | undefined;
  previewSeat: string;
}) {
  const { showtime, movie, layout } = map;
  const { seats, snacks } = draft.input;
  const checkout = useCheckout(draft, quote);
  const viewFrom = parseSeat(previewSeat) ?? {
    row: Math.floor(layout.rows / 2),
    col: Math.floor(layout.cols / 2)
  };
  const breakdown = seats.length ? quote?.breakdown : undefined;
  const blocked = !seats.length || !map.open;
  const buttons = (
    <>
      <Button
        size="lg"
        className="flex-1 max-lg:px-3 lg:w-full lg:flex-none"
        disabled={blocked || checkout.pending}
        onClick={checkout.run}
      >
        {checkout.pending ? <Spinner /> : null}
        {checkout.label}
      </Button>
      {draft.step === 'seats' ? (
        <Button
          size="lg"
          variant="night"
          className="flex-1 max-lg:px-3 lg:w-full lg:flex-none"
          disabled={blocked || checkout.pending}
          onClick={() => draft.goTo('snacks')}
        >
          {snacks.length ? 'Change snacks' : 'Choose snacks'}
        </Button>
      ) : null}
    </>
  );

  return (
    <>
      <aside aria-label="Your order" className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        {draft.step === 'seats' ? (
          <figure>
            <SeatView
              layout={layout}
              row={viewFrom.row}
              col={viewFrom.col}
              imageUrl={movie.stillUrl}
              label={`The screen seen from seat ${seatLabel(viewFrom.row, viewFrom.col)}`}
              className="border-night-rule border"
            />
            <figcaption className="text-haze mt-2">
              The view from seat {seatLabel(viewFrom.row, viewFrom.col)}
            </figcaption>
          </figure>
        ) : null}
        <div>
          <p className="text-lg font-semibold">
            {longDay(showtime.startsAt)}, {clockTime(showtime.startsAt)}
          </p>
          <p className="text-haze">
            {showtime.cinemaName}, {showtime.screenName}, {FORMAT_LABELS[showtime.format]}
          </p>
        </div>
        <div className="space-y-1" aria-live="polite">
          <p>
            {seats.length ? (
              <>
                {pluralize(seats.length, 'seat')}:{' '}
                <span className="font-semibold">{seats.join(', ')}</span>
              </>
            ) : (
              'Choose your seats to see the price.'
            )}
          </p>
        </div>
        {snacks.length && quote?.snacks.length ? (
          <ul aria-label="Snacks in your order" className="space-y-1.5">
            {quote.snacks.map((line) => (
              <li
                key={`${line.snackId}-${line.size}-${line.flavour}`}
                className="flex justify-between gap-4"
              >
                <span>
                  {line.qty} × {line.name}
                  <span className="text-haze block text-sm">
                    {joinWords([line.size, line.flavour])}
                  </span>
                </span>
                <span className="tabular">{formatUsd(line.unitPriceCents * line.qty)}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {seats.length ? <PromoField quote={quote} draft={draft} /> : null}
        {breakdown ? <PriceLines breakdown={breakdown} promoCode={quote?.promo?.code} /> : null}
        <div className="space-y-2.5 max-lg:hidden">{buttons}</div>
      </aside>

      <div className="border-night-rule bg-night fixed inset-x-0 bottom-0 z-40 border-t px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
        <p className="mb-2.5 flex items-baseline justify-between gap-4">
          <span className="text-haze truncate">
            {seats.length ? seats.join(', ') : 'No seats yet'}
          </span>
          <span className="heading tabular text-xl">{formatUsd(breakdown?.totalCents ?? 0)}</span>
        </p>
        <div className="flex flex-row-reverse gap-2.5">{buttons}</div>
      </div>
    </>
  );
}
