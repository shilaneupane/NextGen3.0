import * as showtimesService from '@/features/showtimes/showtimes.service';
import type { AuthUser } from '@/lib/auth';
import { cinemaScope } from '@/lib/utils';
import { addDays, dayKey, nepalInstant } from '@repo/shared';
import * as repository from './reports.repository';
import type { ReportSchema } from './reports.types';

export const getReport = async (
  staff: AuthUser,
  query: { days: number; cinemaId?: string }
): Promise<ReportSchema> => {
  const cinemaId = cinemaScope(staff) ?? query.cinemaId;
  const today = dayKey(new Date());
  const firstDay = addDays(today, -(query.days - 1));
  const scope = { cinemaId, from: nepalInstant(firstDay, '00:00') };
  const [totals, snackCents, daily, movies, cinemas, shows] = await Promise.all([
    repository.totals(scope),
    repository.snackSales(scope),
    repository.daily(scope),
    repository.byMovie(scope),
    repository.byCinema(scope),
    showtimesService.listManaged(staff, { cinemaId, day: today })
  ]);
  const byDay = new Map(daily.map((d) => [d.day, d.netCents]));
  return {
    days: query.days,
    ...totals,
    snackCents,
    daily: Array.from({ length: query.days }, (_, i) => {
      const day = addDays(firstDay, i);
      return { day, netCents: byDay.get(day) ?? 0 };
    }),
    movies,
    cinemas,
    today: shows.map((s) => ({
      showtimeId: s.id,
      movieTitle: s.movieTitle,
      cinemaName: s.cinemaName,
      screenName: s.screenName,
      startsAt: s.startsAt,
      seatsTotal: s.seatsTotal,
      seatsLeft: s.seatsLeft
    }))
  };
};
