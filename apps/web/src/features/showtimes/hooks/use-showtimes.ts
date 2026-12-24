import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { ShowtimeInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export type ShowtimeFilters = { movieId?: string; cinemaId?: string; day?: string };

export const fetchShowtimes = async (
  { signal }: FetchOptions,
  filters: ShowtimeFilters
): Promise<Types.Showtime[]> =>
  (
    await parseApiResponse(
      await apiClient.api.showtimes.$get({ query: filters }, { init: { signal } })
    )
  ).showtimes;

const list = entityQuery('showtimes', fetchShowtimes);

export const showtimesKey = list.key;
export const useShowtimes = (filters: ShowtimeFilters, enabled = true) =>
  list.useEntity([filters], { enabled });
export const getShowtimesState = list.getState;
export const updateShowtimesState = list.updateState;
export const prefetchShowtimes = list.prefetch;
export const invalidateShowtimes = list.invalidate;

export const fetchManagedShowtimes = async (
  { signal }: FetchOptions,
  filters: Omit<ShowtimeFilters, 'movieId'>
): Promise<Types.Showtime[]> =>
  (
    await parseApiResponse(
      await apiClient.api.showtimes.manage.$get({ query: filters }, { init: { signal } })
    )
  ).showtimes;

const managed = entityQuery('managed-showtimes', fetchManagedShowtimes);

export const managedShowtimesKey = managed.key;
export const useManagedShowtimes = (filters: Omit<ShowtimeFilters, 'movieId'>, enabled = true) =>
  managed.useEntity([filters], { enabled });
export const getManagedShowtimesState = managed.getState;
export const updateManagedShowtimesState = managed.updateState;
export const prefetchManagedShowtimes = managed.prefetch;
export const invalidateManagedShowtimes = managed.invalidate;

export const fetchSeatMap = async ({ signal }: FetchOptions, id: string): Promise<Types.SeatMap> =>
  parseApiResponse(
    await apiClient.api.showtimes[':id'].seats.$get({ param: { id } }, { init: { signal } })
  );

const seatMap = entityQuery('seat-map', fetchSeatMap);

export const seatMapKey = seatMap.key;
/** Other people are booking too, so the hall refreshes while it is open. */
export const useSeatMap = (id: string, live = true) =>
  seatMap.useEntity([id], {
    enabled: Boolean(id),
    staleTime: 5_000,
    refetchInterval: live ? 15_000 : false
  });
export const getSeatMapState = seatMap.getState;
export const updateSeatMapState = seatMap.updateState;
export const prefetchSeatMap = seatMap.prefetch;
export const invalidateSeatMap = seatMap.invalidate;

const refresh = () => Promise.all([invalidateManagedShowtimes(), invalidateShowtimes()]);

export const useCreateShowtime = () =>
  useMutation({
    mutationFn: async (json: ShowtimeInput) =>
      (await parseApiResponse(await apiClient.api.showtimes.$post({ json }))).showtime,
    onSuccess: async (showtime) => {
      await refresh();
      toast.success(`${showtime.movieTitle} is on sale`);
    },
    onError: toastError
  });

export const useUpdateShowtimePrice = () =>
  useMutation({
    mutationFn: async ({ id, basePriceCents }: { id: string; basePriceCents: number }) =>
      (
        await parseApiResponse(
          await apiClient.api.showtimes[':id'].$patch({ param: { id }, json: { basePriceCents } })
        )
      ).showtime,
    onSuccess: async () => {
      await refresh();
      toast.success('Price changed. Tickets already sold keep the old price');
    },
    onError: toastError
  });

export const useCancelShowtime = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.showtimes[':id'].$delete({ param: { id } })),
    onSuccess: async () => {
      await refresh();
      toast.success('Showtime removed');
    },
    onError: toastError
  });
