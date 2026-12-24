import { invalidateMovie, invalidateMovies } from '@/features/movies/hooks/use-movies';
import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { ReviewInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export const fetchReviews = async (
  { signal }: FetchOptions,
  movieId: string
): Promise<Types.Review[]> =>
  (
    await parseApiResponse(
      await apiClient.api.reviews.movie[':movieId'].$get(
        { param: { movieId } },
        { init: { signal } }
      )
    )
  ).reviews;

const query = entityQuery('reviews', fetchReviews);

export const reviewsKey = query.key;
export const useReviews = (movieId: string) => query.useEntity([movieId]);
export const getReviewsState = query.getState;
export const updateReviewsState = query.updateState;
export const prefetchReviews = query.prefetch;
export const invalidateReviews = query.invalidate;

const refresh = () => Promise.all([invalidateReviews(), invalidateMovie(), invalidateMovies()]);

export const useSaveReview = (movieId: string) =>
  useMutation({
    mutationFn: async (json: ReviewInput) =>
      parseApiResponse(
        await apiClient.api.reviews.movie[':movieId'].$put({ param: { movieId }, json })
      ),
    onSuccess: async () => {
      await refresh();
      toast.success('Your review is posted');
    },
    onError: toastError
  });

export const useDeleteReview = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.reviews[':id'].$delete({ param: { id } })),
    onSuccess: async () => {
      await refresh();
      toast.success('Review deleted');
    },
    onError: toastError
  });
