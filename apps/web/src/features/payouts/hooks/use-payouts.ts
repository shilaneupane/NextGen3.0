import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const fetchPayouts = async (
  { signal }: FetchOptions,
  cinemaId: string
): Promise<Types.Payouts> =>
  parseApiResponse(await apiClient.api.payouts.$get({ query: { cinemaId } }, { init: { signal } }));

const query = entityQuery('payouts', fetchPayouts);

export const payoutsKey = query.key;
export const usePayouts = (cinemaId: string) =>
  query.useEntity([cinemaId], { enabled: Boolean(cinemaId), staleTime: 0 });
export const getPayoutsState = query.getState;
export const updatePayoutsState = query.updateState;
export const prefetchPayouts = query.prefetch;
export const invalidatePayouts = query.invalidate;

export const useConnectStripe = () =>
  useMutation({
    mutationFn: async (cinemaId: string) =>
      parseApiResponse(await apiClient.api.payouts.connect.$post({ json: { cinemaId } })),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: toastError
  });
