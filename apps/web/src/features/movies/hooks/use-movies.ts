import { invalidateHome } from '@/features/platform/hooks/use-home';
import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { MovieInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export type MoviesView = 'public' | 'manage';

export const fetchMovies = async (
  { signal }: FetchOptions = {},
  view: MoviesView = 'public'
): Promise<Types.Movie[]> => {
  const init = { init: { signal } };
  const data =
    view === 'manage'
      ? await parseApiResponse(await apiClient.api.movies.manage.$get({}, init))
      : await parseApiResponse(await apiClient.api.movies.$get({}, init));
  return data.movies;
};

const list = entityQuery('movies', fetchMovies);

export const moviesKey = list.key;
export const useMovies = (view: MoviesView = 'public') => list.useEntity([view]);
export const getMoviesState = list.getState;
export const updateMoviesState = list.updateState;
export const prefetchMovies = list.prefetch;
export const invalidateMovies = list.invalidate;

export const fetchMovie = async ({ signal }: FetchOptions, slug: string): Promise<Types.Movie> =>
  (
    await parseApiResponse(
      await apiClient.api.movies.slug[':slug'].$get({ param: { slug } }, { init: { signal } })
    )
  ).movie;

const single = entityQuery('movie', fetchMovie);

export const movieKey = single.key;
export const useMovie = (slug: string) => single.useEntity([slug]);
export const getMovieState = single.getState;
export const updateMovieState = single.updateState;
export const prefetchMovie = single.prefetch;
export const invalidateMovie = single.invalidate;

const refresh = () => Promise.all([invalidateMovies(), invalidateMovie(), invalidateHome()]);

export const useSaveMovie = () =>
  useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: MovieInput }) =>
      id
        ? (
            await parseApiResponse(
              await apiClient.api.movies[':id'].$put({ param: { id }, json: input })
            )
          ).movie
        : (await parseApiResponse(await apiClient.api.movies.$post({ json: input }))).movie,
    onSuccess: async (movie) => {
      await refresh();
      toast.success(`${movie.title} is saved`);
    },
    onError: toastError
  });

export const useDeleteMovie = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.movies[':id'].$delete({ param: { id } })),
    onSuccess: async ({ archived }) => {
      await refresh();
      toast.success(archived ? 'Film archived. Past bookings keep its name' : 'Film deleted');
    },
    onError: toastError
  });
