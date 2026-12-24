import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { SnackInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export const fetchSnacks = async ({ signal }: FetchOptions = {}): Promise<Types.Snack[]> =>
  (await parseApiResponse(await apiClient.api.snacks.$get({}, { init: { signal } }))).snacks;

const query = entityQuery('snacks', fetchSnacks);

export const snacksKey = query.key;
export const useSnacks = () => query.useEntity([]);
export const getSnacksState = query.getState;
export const updateSnacksState = query.updateState;
export const prefetchSnacks = query.prefetch;
export const invalidateSnacks = query.invalidate;

export const useSaveSnack = () =>
  useMutation({
    mutationFn: async ({ id, input }: { id?: string; input: SnackInput }) =>
      id
        ? (
            await parseApiResponse(
              await apiClient.api.snacks[':id'].$put({ param: { id }, json: input })
            )
          ).snack
        : (await parseApiResponse(await apiClient.api.snacks.$post({ json: input }))).snack,
    onSuccess: async (snack) => {
      await invalidateSnacks();
      toast.success(`${snack.name} is saved`);
    },
    onError: toastError
  });

export const useDeleteSnack = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.snacks[':id'].$delete({ param: { id } })),
    onSuccess: async () => {
      await invalidateSnacks();
      toast.success('Snack deleted');
    },
    onError: toastError
  });
