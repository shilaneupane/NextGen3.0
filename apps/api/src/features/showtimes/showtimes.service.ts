import { env } from '@/config/env.config';
import * as bookingsRepository from '@/features/bookings/bookings.repository';
import * as cinemasRepository from '@/features/cinemas/cinemas.repository';
import * as moviesRepository from '@/features/movies/movies.repository';
import * as settingsService from '@/features/settings/settings.service';
import type { AuthUser } from '@/lib/auth';
import { NO_CARDS_MESSAGE } from '@/lib/constants';
import { assertCinemaAccess, cinemaScope } from '@/lib/utils';
import {
  addDays,
  BOOKING_WINDOW_DAYS,
  clockTime,
  dayKey,
  nepalInstant,
  seatPriceCents,
  SEAT_TIERS,
  tierForRow,
  toDate,
  type ShowtimeInput
} from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './showtimes.repository';
import type { SeatMapSchema } from './showtimes.types';

/** Minutes between two films for people to leave and cleaners to work. */
const TURNAROUND_MINUTES = 15;

const dayRange = (day: string, days = 1) => ({
  from: nepalInstant(day, '00:00'),
  to: nepalInstant(addDays(day, days), '00:00')
});

export const listUpcoming = async (filters: {
  movieId?: string;
  cinemaId?: string;
  day?: string;
}) => {
  const now = new Date();
  const range = filters.day ? dayRange(filters.day) : dayRange(dayKey(now), BOOKING_WINDOW_DAYS);
  const from = range.from.getTime() < now.getTime() ? now : range.from;
  if (from >= range.to) return [];
  const [showtimes] = await Promise.all([
    repository.listPublic({ ...filters, from, to: range.to }),
    bookingsRepository.releaseExpiredHolds()
  ]);
  return showtimes;
};

export const listManaged = (user: AuthUser, filters: { cinemaId?: string; day?: string }) => {
  const scope = cinemaScope(user);
  return repository.listManaged({
    cinemaId: scope ?? filters.cinemaId,
    ...dayRange(filters.day ?? dayKey(new Date()))
  });
};

const load = async (id: string) => {
  const showtime = await repository.findById(id);
  if (!showtime) throw new HTTPException(404, { message: 'This showtime is no longer available' });
  return showtime;
};

export const getSeatMap = async (id: string, userId?: string): Promise<SeatMapSchema> => {
  const [showtime, source, takenSeats, settings] = await Promise.all([
    load(id),
    repository.findSeatMapSource(id),
    repository.takenSeats(id, userId),
    settingsService.getSettings(),
    bookingsRepository.releaseExpiredHolds()
  ]);
  if (!source) throw new HTTPException(404, { message: 'This showtime is no longer available' });
  const { status, ...movie } = source.movie;
  const closedReason = settings.bookingsPaused
    ? 'Bookings are paused for maintenance. Please try again later.'
    : toDate(showtime.startsAt).getTime() <= Date.now()
      ? 'This show has already started.'
      : !source.cinemaActive || status === 'archived'
        ? 'This show is no longer on sale.'
        : env.stripeEnabled && source.cardPayments !== 'active'
          ? NO_CARDS_MESSAGE
          : null;
  const used = new Set(
    Array.from({ length: source.layout.rows }, (_, row) => tierForRow(row, source.layout))
  );
  return {
    showtime,
    movie,
    layout: source.layout,
    tiers: SEAT_TIERS.filter((tier) => used.has(tier)).map((tier) => ({
      tier,
      priceCents: seatPriceCents(showtime.basePriceCents, tier)
    })),
    takenSeats,
    open: closedReason === null,
    closedReason
  };
};

export const createShowtime = async (user: AuthUser, input: ShowtimeInput) => {
  const [screen, movie] = await Promise.all([
    cinemasRepository.findScreen(input.screenId),
    moviesRepository.findById(input.movieId)
  ]);
  if (!screen) throw new HTTPException(404, { message: 'Screen not found' });
  if (!movie || movie.status === 'archived')
    throw new HTTPException(404, { message: 'Film not found' });
  assertCinemaAccess(user, screen.cinemaId);

  const startsAt = nepalInstant(input.day, input.time);
  if (startsAt.getTime() <= Date.now()) {
    throw new HTTPException(400, { message: 'Choose a time in the future' });
  }
  const endOf = (start: Date, minutes: number) =>
    start.getTime() + (minutes + TURNAROUND_MINUTES) * 60_000;
  const clash = (await repository.nearby(screen.id, startsAt)).find((other) => {
    const otherStart = toDate(other.startsAt);
    return (
      otherStart.getTime() < endOf(startsAt, movie.durationMinutes) &&
      startsAt.getTime() < endOf(otherStart, other.durationMinutes)
    );
  });
  if (clash) {
    throw new HTTPException(400, {
      message: `${screen.name} is busy: ${clash.movieTitle} starts at ${clockTime(clash.startsAt)}`
    });
  }
  const id = await repository.insert({
    movieId: movie.id,
    cinemaId: screen.cinemaId,
    screenId: screen.id,
    startsAt: startsAt.toISOString(),
    basePriceCents: input.basePriceCents,
    format: screen.format
  });
  if (!id) throw new HTTPException(500, { message: 'The showtime was not saved' });
  return load(id);
};

export const updatePrice = async (user: AuthUser, id: string, basePriceCents: number) => {
  const showtime = await load(id);
  assertCinemaAccess(user, showtime.cinemaId);
  await repository.update(id, { basePriceCents });
  return load(id);
};

export const cancelShowtime = async (user: AuthUser, id: string) => {
  const showtime = await load(id);
  assertCinemaAccess(user, showtime.cinemaId);
  await bookingsRepository.releaseExpiredHolds();
  if ((await repository.takenSeats(id)).length) {
    throw new HTTPException(400, {
      message: 'People have booked this show. Refund their bookings first, then remove it'
    });
  }
  await repository.update(id, { cancelled: true });
};
