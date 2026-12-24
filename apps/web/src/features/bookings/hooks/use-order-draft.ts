import type { Types } from '@/types';
import {
  bookingSchema,
  compareSeats,
  MAX_SEATS_PER_BOOKING,
  seatExists,
  type BookingInput,
  type Fulfilment,
  type SnackLineInput
} from '@repo/shared';
import { parseAsArrayOf, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';
import { useState } from 'react';
import { toast } from 'sonner';

export const BOOKING_STEPS = ['seats', 'snacks'] as const;
export type BookingStep = (typeof BOOKING_STEPS)[number];

const extrasSchema = bookingSchema.pick({ snacks: true, fulfilment: true, promoCode: true });
type Extras = { snacks: SnackLineInput[]; fulfilment: Fulfilment; promoCode?: string };

const storageKey = (showtimeId: string) => `nextgen-order-${showtimeId}`;

const loadExtras = (showtimeId: string): Extras => {
  try {
    return extrasSchema.parse(JSON.parse(sessionStorage.getItem(storageKey(showtimeId)) ?? ''));
  } catch {
    return { snacks: [], fulfilment: 'seat' };
  }
};

/**
 * The order being put together. Seats and the step live in the address, so refresh, back and sharing work.
 * Snacks and the promo code stay in this tab, and survive signing in or coming back from payment.
 */
export const useOrderDraft = (map: Types.SeatMap) => {
  const showtimeId = map.showtime.id;
  const [url, setUrl] = useQueryStates(
    {
      seats: parseAsArrayOf(parseAsString).withDefault([]),
      step: parseAsStringLiteral(BOOKING_STEPS).withDefault('seats')
    },
    { history: 'replace' }
  );
  const [extras, setExtras] = useState(() => loadExtras(showtimeId));

  const wanted = [...new Set(url.seats)].filter((seat) => seatExists(seat, map.layout));
  const lostSeats = wanted.filter((seat) => map.takenSeats.includes(seat));
  const seats = wanted
    .filter((seat) => !lostSeats.includes(seat))
    .sort(compareSeats)
    .slice(0, MAX_SEATS_PER_BOOKING);
  const step: BookingStep = seats.length ? url.step : 'seats';

  const updateExtras = (patch: Partial<Extras>) => {
    const next = { ...extras, ...patch };
    setExtras(next);
    sessionStorage.setItem(storageKey(showtimeId), JSON.stringify(next));
  };

  const toggleSeat = (seat: string) => {
    if (seats.includes(seat)) {
      void setUrl({ seats: seats.filter((s) => s !== seat) });
      return;
    }
    if (seats.length >= MAX_SEATS_PER_BOOKING) {
      toast.info(`You can book up to ${MAX_SEATS_PER_BOOKING} seats at a time`);
      return;
    }
    void setUrl({ seats: [...seats, seat].sort(compareSeats) });
  };

  const goTo = (next: BookingStep) => {
    void setUrl({ step: next, seats }, { history: 'push' });
    window.scrollTo({ top: 0 });
  };

  const input: BookingInput = { showtimeId, seats, ...extras };
  return { input, step, lostSeats, toggleSeat, goTo, updateExtras };
};

export type OrderDraft = ReturnType<typeof useOrderDraft>;

/** The address that opens an order again with its seats still chosen. */
export const orderPath = (showtimeId: string, seats: string[], step: BookingStep = 'seats') =>
  `/book/${showtimeId}?seats=${seats.join(',')}&step=${step}`;

export const clearOrderDraft = (showtimeId: string) =>
  sessionStorage.removeItem(storageKey(showtimeId));
