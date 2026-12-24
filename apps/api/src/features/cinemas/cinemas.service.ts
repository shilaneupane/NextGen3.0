import type { AuthUser } from '@/lib/auth';
import { assertCinemaAccess, hasRole, uniqueSlug } from '@/lib/utils';
import { parseSeat, seatExists, type CinemaInput, type ScreenInput } from '@repo/shared';
import { HTTPException } from 'hono/http-exception';
import * as repository from './cinemas.repository';

const load = async (id: string) => {
  const cinema = await repository.findById(id);
  if (!cinema) throw new HTTPException(404, { message: 'Cinema not found' });
  return cinema;
};

export const getCinema = async (slug: string) => {
  const cinema = await repository.findBySlug(slug);
  if (!cinema?.active) throw new HTTPException(404, { message: 'Cinema not found' });
  return cinema;
};

export const createCinema = async (input: CinemaInput) => {
  const id = await repository.insertCinema({ ...input, slug: uniqueSlug(input.name) });
  if (!id) throw new HTTPException(500, { message: 'The cinema was not saved' });
  return load(id);
};

export const updateCinema = async (user: AuthUser, id: string, input: CinemaInput) => {
  assertCinemaAccess(user, id);
  const current = await load(id);
  if (input.active !== current.active && !hasRole(user, 'superadmin')) {
    throw new HTTPException(403, { message: 'Only the super admin can open or close a cinema' });
  }
  await repository.updateCinema(id, input);
  return load(id);
};

/** Keeps only the rows and seats that still exist after the hall changes size. */
const tidy = (input: ScreenInput): ScreenInput => ({
  ...input,
  reclinerRows: input.reclinerRows.filter((r) => r < input.rows),
  premiumRows: input.premiumRows.filter((r) => r < input.rows && !input.reclinerRows.includes(r)),
  blockedSeats: input.blockedSeats.filter((label) => {
    const seat = parseSeat(label);
    return seat && seat.row < input.rows && seat.col < input.cols;
  })
});

export const createScreen = async (user: AuthUser, cinemaId: string, input: ScreenInput) => {
  assertCinemaAccess(user, cinemaId);
  await load(cinemaId);
  const screen = await repository.insertScreen({ ...tidy(input), cinemaId });
  if (!screen) throw new HTTPException(500, { message: 'The screen was not saved' });
  return screen;
};

const loadScreen = async (user: AuthUser, screenId: string) => {
  const screen = await repository.findScreen(screenId);
  if (!screen) throw new HTTPException(404, { message: 'Screen not found' });
  assertCinemaAccess(user, screen.cinemaId);
  return screen;
};

export const updateScreen = async (user: AuthUser, screenId: string, input: ScreenInput) => {
  await loadScreen(user, screenId);
  const next = tidy(input);
  const lost = (await repository.upcomingSoldSeats(screenId)).filter(
    (seat) => !seatExists(seat, next)
  );
  if (lost.length) {
    throw new HTTPException(400, {
      message: `Already booked for a coming show: ${lost.join(', ')}. Refund those bookings first`
    });
  }
  const screen = await repository.updateScreen(screenId, next);
  if (!screen) throw new HTTPException(500, { message: 'The screen was not saved' });
  return screen;
};

export const deleteScreen = async (user: AuthUser, screenId: string) => {
  await loadScreen(user, screenId);
  if ((await repository.showtimeCount(screenId)) > 0) {
    throw new HTTPException(400, { message: 'This screen has showtimes, so it cannot be deleted' });
  }
  await repository.removeScreen(screenId);
};
