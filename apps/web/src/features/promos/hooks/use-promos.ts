import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { PromoInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export const fetchPromos = async ({ signal }: FetchOptions = {}): Promise<Types.Promo[]> =>
  (await parseApiResponse(await apiClient.api.promos.$get({}, { init: { signal } }))).promos;

const query = entityQuery('promos', fetchPromos);

export const promosKey = query.key;
export const usePromos = () => query.useEntity([]);
export const getPromosState = query.getState;
export const updatePromosState = query.updateState;
export const prefetchPromos = query.prefetch;
export const invalidatePromos = query.invalidate;

export const useCreatePromo = () =>
  useMutation({
    mutationFn: async (json: PromoInput) =>
      (await parseApiResponse(await apiClient.api.promos.$post({ json }))).promo,
    onSuccess: async (promo) => {
      await invalidatePromos();
      toast.success(`${promo.code} works now`);
    },
    onError: toastError
  });

export const useTogglePromo = () =>
  useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) =>
      (
        await parseApiResponse(
          await apiClient.api.promos[':id'].$patch({ param: { id }, json: { active } })
        )
      ).promo,
    onSuccess: async (promo) => {
      await invalidatePromos();
      toast.success(promo.active ? `${promo.code} is on` : `${promo.code} is off`);
    },
    onError: toastError
  });

export const useDeletePromo = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.promos[':id'].$delete({ param: { id } })),
    onSuccess: async () => {
      await invalidatePromos();
      toast.success('Code deleted');
    },
    onError: toastError
  });
