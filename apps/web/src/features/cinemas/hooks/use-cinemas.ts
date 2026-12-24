import { invalidateHome } from '@/features/platform/hooks/use-home';
import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { CinemaInput, ScreenInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export type CinemasView = 'public' | 'manage';

export const fetchCinemas = async (
  { signal }: FetchOptions = {},
  view: CinemasView = 'public'
): Promise<Types.Cinema[]> => {
  const init = { init: { signal } };
  const data =
    view === 'manage'
      ? await parseApiResponse(await apiClient.api.cinemas.manage.$get({}, init))
      : await parseApiResponse(await apiClient.api.cinemas.$get({}, init));
  return data.cinemas;
};

const list = entityQuery('cinemas', fetchCinemas);

export const cinemasKey = list.key;
export const useCinemas = (view: CinemasView = 'public') => list.useEntity([view]);
export const getCinemasState = list.getState;
export const updateCinemasState = list.updateState;
export const prefetchCinemas = list.prefetch;
export const invalidateCinemas = list.invalidate;

export const fetchCinema = async ({ signal }: FetchOptions, slug: string): Promise<Types.Cinema> =>
  (
    await parseApiResponse(
      await apiClient.api.cinemas.slug[':slug'].$get({ param: { slug } }, { init: { signal } })
    )
  ).cinema;

const single = entityQuery('cinema', fetchCinema);

export const cinemaKey = single.key;
export const useCinema = (slug: string) => single.useEntity([slug]);
export const getCinemaState = single.getState;
export const updateCinemaState = single.updateState;
export const prefetchCinema = single.prefetch;
export const invalidateCinema = single.invalidate;

const refresh = () => Promise.all([invalidateCinemas(), invalidateCinema(), invalidateHome()]);

export const useSaveCinema = () =>
  useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: CinemaInput }) =>
      id
        ? (
            await parseApiResponse(
              await apiClient.api.cinemas[':id'].$put({ param: { id }, json: input })
            )
          ).cinema
        : (await parseApiResponse(await apiClient.api.cinemas.$post({ json: input }))).cinema,
    onSuccess: async (cinema) => {
      await refresh();
      toast.success(`${cinema.name} is saved`);
    },
    onError: toastError
  });

export const useSaveScreen = () =>
  useMutation({
    mutationFn: async ({
      cinemaId,
      screenId,
      input
    }: {
      cinemaId: string;
      screenId?: string;
      input: ScreenInput;
    }) =>
      screenId
        ? (
            await parseApiResponse(
              await apiClient.api.cinemas.screens[':screenId'].$put({
                param: { screenId },
                json: input
              })
            )
          ).screen
        : (
            await parseApiResponse(
              await apiClient.api.cinemas[':id'].screens.$post({
                param: { id: cinemaId },
                json: input
              })
            )
          ).screen,
    onSuccess: async (screen) => {
      await refresh();
      toast.success(`${screen.name} is saved`);
    },
    onError: toastError
  });

export const useDeleteScreen = () =>
  useMutation({
    mutationFn: async (screenId: string) =>
      parseApiResponse(
        await apiClient.api.cinemas.screens[':screenId'].$delete({ param: { screenId } })
      ),
    onSuccess: async () => {
      await refresh();
      toast.success('Screen deleted');
    },
    onError: toastError
  });
