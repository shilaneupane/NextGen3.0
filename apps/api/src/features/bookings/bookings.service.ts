import { env } from '@/config/env.config';
import type { TicketDetails } from '@/documents/ticket-pdf';
import { refundBookingPayments } from '@/features/checkout/checkout.repository';
import * as notificationsRepository from '@/features/notifications/notifications.repository';
import * as payoutsRepository from '@/features/payouts/payouts.repository';
import * as promosService from '@/features/promos/promos.service';
import * as settingsService from '@/features/settings/settings.service';
import * as showtimesService from '@/features/showtimes/showtimes.service';
import * as snacksService from '@/features/snacks/snacks.service';
import type { AuthUser } from '@/lib/auth';
import { NO_CARDS_MESSAGE } from '@/lib/constants';
import { createTicketPdf, sendCancelledEmail, sendTicketEmail } from '@/lib/mailer';
import { assertCinemaAccess, bookingCode, cinemaScope, paymentNumber } from '@/lib/utils';
import {
  clockTime,
  compareSeats,
  dayKey,
  HOLD_MINUTES,
  longDay,
  parseSeat,
  priceOrder,
  refundPercentAt,
  seatExists,
  seatPriceCents,
  STRIPE_HOLD_MINUTES,
  tierForRow,
  toDate,
  type BookingInput,
  type CancellationRules,
  type SnackOrderInput
} from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './bookings.repository';
import type { FullBooking } from './bookings.repository';
import type {
  BookingSchema,
  CheckInResultSchema,
  HeldBookingSchema,
  ManagedBookingsSchema,
  QuoteSchema
} from './bookings.types';

const MANAGED_PAGE_SIZE = 20;

const hasEnded = (row: Pick<FullBooking, 'startsAt' | 'movie'>) =>
  toDate(row.startsAt).getTime() + row.movie.durationMinutes * 60_000 < Date.now();

const settledPayments = (row: FullBooking) =>
  row.payments.filter((p) => p.status === 'paid' || p.status === 'refunded');

export const toResponse = (
  row: FullBooking,
  rules: CancellationRules,
  viewer: 'owner' | 'staff'
): BookingSchema => {
  const settled = settledPayments(row);
  const settledIds = settled.map((p) => p.id);
  const pending = row.payments.find((p) => p.status === 'pending' && p.kind === 'tickets');
  const waiting = row.booking.status === 'pending';
  return {
    id: row.booking.id,
    code: row.booking.code,
    status: row.booking.status,
    ticketToken:
      viewer === 'owner' && row.booking.status === 'confirmed' ? row.booking.ticketToken : null,
    fulfilment: row.booking.fulfilment,
    holdExpiresAt: row.booking.holdExpiresAt,
    createdAt: row.booking.createdAt,
    checkedInAt: row.booking.checkedInAt,
    cancelReason: row.booking.cancelReason,
    refundedCents: row.booking.refundedCents,
    paidCents: settled.reduce((sum, p) => sum + p.totalCents, 0),
    refundPercent:
      row.booking.status === 'confirmed' && !row.booking.checkedInAt
        ? refundPercentAt(row.startsAt, rules)
        : 0,
    pendingPaymentId: waiting ? (pending?.id ?? null) : null,
    startsAt: row.startsAt,
    ended: hasEnded(row),
    format: row.format,
    screenName: row.screenName,
    customer: row.customer,
    movie: row.movie,
    cinema: row.cinema,
    seats: row.seats
      .map(({ seat, tier, priceCents }) => ({ seat, tier, priceCents }))
      .sort((a, b) => compareSeats(a.seat, b.seat)),
    snacks: row.snacks
      .filter((s) => waiting || settledIds.includes(s.paymentId))
      .map(({ name, size, flavour, qty, unitPriceCents }) => ({
        name,
        size,
        flavour,
        qty,
        unitPriceCents
      }))
  };
};

export const quote = async (input: BookingInput): Promise<QuoteSchema> => {
  const map = await showtimesService.getSeatMap(input.showtimeId);
  if (!map.open)
    throw new HTTPException(409, { message: map.closedReason ?? 'This show is closed' });
  const missing = input.seats.filter((seat) => !seatExists(seat, map.layout));
  if (missing.length) {
    throw new HTTPException(400, {
      message: `Not for sale: ${missing.join(', ')}. Choose other seats`
    });
  }
  const seats = [...input.seats].sort(compareSeats).map((seat) => {
    const tier = tierForRow(parseSeat(seat)?.row ?? 0, map.layout);
    return { seat, tier, priceCents: seatPriceCents(map.showtime.basePriceCents, tier) };
  });
  const [snacks, settings, { promo, error }] = await Promise.all([
    snacksService.priceSnacks(input.snacks),
    settingsService.getSettings(),
    promosService.resolvePromo(input.promoCode)
  ]);
  const subtotal =
    seats.reduce((sum, s) => sum + s.priceCents, 0) +
    snacks.reduce((sum, s) => sum + s.unitPriceCents * s.qty, 0);
  return {
    seats,
    snacks,
    breakdown: priceOrder(subtotal, settings, promo?.percentOff ?? 0),
    promo: promo ? { code: promo.code, label: promo.label, percentOff: promo.percentOff } : null,
    promoError: error
  };
};

const chooseProvider = (totalCents: number) => {
  if (totalCents === 0) return 'free' as const;
  if (env.stripeEnabled) return 'stripe' as const;
  if (env.demoPaymentsEnabled) return 'demo' as const;
  throw new HTTPException(503, { message: 'Payments are not set up yet. Please try again later' });
};

export const createBooking = async (
  userId: string,
  input: BookingInput
): Promise<HeldBookingSchema> => {
  const priced = await quote(input);
  if (priced.promoError) throw new HTTPException(400, { message: priced.promoError });
  const map = await showtimesService.getSeatMap(input.showtimeId);
  const provider = chooseProvider(priced.breakdown.totalCents);
  const holdMinutes = provider === 'stripe' ? STRIPE_HOLD_MINUTES : HOLD_MINUTES;
  const { promo } = await promosService.resolvePromo(input.promoCode);
  try {
    return await repository.createHold({
      booking: {
        code: bookingCode(),
        userId,
        showtimeId: input.showtimeId,
        cinemaId: map.showtime.cinemaId,
        fulfilment: input.fulfilment,
        holdExpiresAt: new Date(Date.now() + holdMinutes * 60_000).toISOString()
      },
      seats: priced.seats,
      payment: {
        number: paymentNumber(),
        userId,
        kind: 'tickets',
        provider,
        fulfilment: input.fulfilment,
        ...priced.breakdown,
        promoId: promo?.id ?? null,
        promoCode: promo?.code ?? null
      },
      snacks: priced.snacks
    });
  } catch (error) {
    if (error instanceof repository.SeatsTakenError) {
      const { seats } = error;
      throw new HTTPException(409, {
        message: `Seat${seats.length > 1 ? 's' : ''} ${seats.join(', ')} ${seats.length > 1 ? 'were' : 'was'} just taken. Choose another`
      });
    }
    throw error;
  }
};

const loadOwned = async (userId: string, id: string) => {
  const row = await repository.findById(id);
  if (!row || row.booking.userId !== userId) {
    throw new HTTPException(404, { message: 'Booking not found' });
  }
  return row;
};

export const listMine = async (userId: string) => {
  await repository.releaseExpiredHolds();
  const [rows, rules] = await Promise.all([
    repository.listForUser(userId),
    settingsService.getSettings()
  ]);
  return rows.map((row) => toResponse(row, rules, 'owner'));
};

export const getMine = async (userId: string, id: string) => {
  await repository.releaseExpiredHolds();
  const [row, rules] = await Promise.all([loadOwned(userId, id), settingsService.getSettings()]);
  return toResponse(row, rules, 'owner');
};

export const releaseHold = async (userId: string, id: string) => {
  await loadOwned(userId, id);
  await repository.releaseHold(id, userId);
};

export const orderSnacks = async (
  userId: string,
  bookingId: string,
  input: SnackOrderInput
): Promise<HeldBookingSchema> => {
  const row = await loadOwned(userId, bookingId);
  if (row.booking.status !== 'confirmed' || hasEnded(row)) {
    throw new HTTPException(400, { message: 'Snacks can only be added to a coming booking' });
  }
  const [snacks, settings] = await Promise.all([
    snacksService.priceSnacks(input.snacks),
    settingsService.getSettings()
  ]);
  const subtotal = snacks.reduce((sum, s) => sum + s.unitPriceCents * s.qty, 0);
  if (env.stripeEnabled && !(await payoutsRepository.canTakeCards(row.booking.cinemaId))) {
    throw new HTTPException(409, { message: NO_CARDS_MESSAGE });
  }
  const breakdown = priceOrder(subtotal, { feePercent: 0, taxPercent: settings.taxPercent });
  const paymentId = await repository.createSnackOrder(
    bookingId,
    {
      number: paymentNumber(),
      userId,
      kind: 'snacks',
      provider: chooseProvider(breakdown.totalCents),
      fulfilment: input.fulfilment,
      ...breakdown
    },
    snacks
  );
  return { bookingId, paymentId };
};

const cancel = async (row: FullBooking, percent: number, reason: string) => {
  const refundedCents = await repository.transaction(async (tx) => {
    const current = await repository.lockForCancel(tx, row.booking.id);
    if (current?.status !== 'confirmed') {
      throw new HTTPException(409, { message: 'This booking is no longer active' });
    }
    if (current.checkedInAt) {
      throw new HTTPException(409, { message: 'This ticket has already been used at the door' });
    }
    const amount = await refundBookingPayments(tx, row.booking.id, percent);
    await repository.markCancelled(tx, row.booking.id, {
      cancelReason: reason,
      refundedCents: amount
    });
    return amount;
  });
  const when = `${longDay(row.startsAt)}, ${clockTime(row.startsAt)}`;
  await Promise.all([
    notificationsRepository.insert({
      userId: row.booking.userId,
      title: `Booking ${row.booking.code} is cancelled`,
      body: `${row.movie.title}, ${when}. ${reason}`,
      href: '/tickets'
    }),
    sendCancelledEmail(row.customer.email, {
      name: row.customer.name,
      code: row.booking.code,
      movieTitle: row.movie.title,
      when,
      reason,
      refundCents: refundedCents
    })
  ]);
};

export const cancelMine = async (userId: string, id: string) => {
  const [row, rules] = await Promise.all([loadOwned(userId, id), settingsService.getSettings()]);
  const percent = refundPercentAt(row.startsAt, rules);
  if (percent === 0) {
    throw new HTTPException(400, {
      message: `Bookings cannot be cancelled less than ${rules.partialCancelHours} hr before the show`
    });
  }
  await cancel(
    row,
    percent,
    percent === 100
      ? 'You cancelled in time for a full refund.'
      : `You cancelled close to the show, so ${percent}% is refunded.`
  );
  return getMine(userId, id);
};

const loadManaged = async (staff: AuthUser, id: string) => {
  const row = await repository.findById(id);
  if (!row) throw new HTTPException(404, { message: 'Booking not found' });
  assertCinemaAccess(staff, row.booking.cinemaId);
  return row;
};

export const refundManaged = async (staff: AuthUser, id: string) => {
  const row = await loadManaged(staff, id);
  await cancel(row, 100, 'The cinema cancelled it with a full refund.');
  const [updated, rules] = await Promise.all([
    loadManaged(staff, id),
    settingsService.getSettings()
  ]);
  return toResponse(updated, rules, 'staff');
};

export const listManaged = async (
  staff: AuthUser,
  query: { q?: string; status?: 'confirmed' | 'cancelled'; page: number }
): Promise<ManagedBookingsSchema> => {
  const [{ rows, total }, rules] = await Promise.all([
    repository.listManaged({
      cinemaId: cinemaScope(staff),
      q: query.q,
      status: query.status,
      limit: MANAGED_PAGE_SIZE,
      offset: (query.page - 1) * MANAGED_PAGE_SIZE
    }),
    settingsService.getSettings()
  ]);
  return {
    bookings: rows.map((row) => toResponse(row, rules, 'staff')),
    total,
    page: query.page,
    pageSize: MANAGED_PAGE_SIZE
  };
};

export const checkIn = async (staff: AuthUser, ticket: string): Promise<CheckInResultSchema> => {
  const found = await repository.findByTicket(ticket);
  if (!found || found.booking.status === 'pending' || found.booking.status === 'expired') {
    throw new HTTPException(404, { message: 'No paid booking matches this ticket' });
  }
  assertCinemaAccess(staff, found.booking.cinemaId);
  const rules = await settingsService.getSettings();
  const respond = (result: CheckInResultSchema['result'], message: string, row = found) => ({
    result,
    message,
    booking: toResponse(row, rules, 'staff')
  });
  if (found.booking.status === 'cancelled')
    return respond('cancelled', 'This booking was cancelled');
  if (dayKey(found.startsAt) !== dayKey(new Date())) {
    return respond(
      'wrong_day',
      `This ticket is for ${longDay(found.startsAt)}, ${clockTime(found.startsAt)}`
    );
  }
  if (!(await repository.checkIn(found.booking.id))) {
    return respond(
      'already_used',
      found.booking.checkedInAt
        ? `Already used at ${clockTime(found.booking.checkedInAt)}`
        : 'Already used a moment ago'
    );
  }
  return respond('admitted', 'Let them in', await loadManaged(staff, found.booking.id));
};

const loadTicket = async (bookingId: string) => {
  const row = await repository.findById(bookingId);
  if (row?.booking.status !== 'confirmed') {
    throw new HTTPException(400, { message: 'Only confirmed bookings have a ticket' });
  }
  const view = toResponse(row, await settingsService.getSettings(), 'staff');
  const ticket: TicketDetails = {
    code: view.code,
    movieTitle: view.movie.title,
    certificate: view.movie.certificate,
    cinemaName: view.cinema.name,
    cinemaAddress: view.cinema.address,
    screenName: view.screenName,
    day: longDay(view.startsAt),
    time: clockTime(view.startsAt),
    seats: view.seats.map((s) => s.seat),
    snacks: view.snacks.map((s) => ({
      qty: s.qty,
      name: s.name,
      detail: [s.size, s.flavour].filter(Boolean).join(', ')
    })),
    snackHandover:
      view.fulfilment === 'seat' ? 'brought to your seat' : 'collect at the snack counter',
    totalCents: view.paidCents
  };
  return { ticket, token: row.booking.ticketToken, customer: row.customer };
};

export const emailTicket = async (bookingId: string) => {
  const { ticket, token, customer } = await loadTicket(bookingId);
  return sendTicketEmail(customer.email, token, {
    ...ticket,
    name: customer.name,
    ticketUrl: `${env.FRONTEND_URL}/tickets/${bookingId}`
  });
};

export const downloadMine = async (userId: string, id: string) => {
  await loadOwned(userId, id);
  const { ticket, token } = await loadTicket(id);
  return {
    filename: `NextGen-ticket-${ticket.code}.pdf`,
    pdf: await createTicketPdf(token, ticket)
  };
};

export const emailMine = async (userId: string, id: string) => {
  await loadOwned(userId, id);
  return emailTicket(id);
};
