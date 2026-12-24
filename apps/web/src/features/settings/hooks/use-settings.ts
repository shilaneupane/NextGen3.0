import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { SettingsInput } from '@repo/shared';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

export const fetchSettings = async ({ signal }: FetchOptions = {}): Promise<Types.Settings> =>
  (await parseApiResponse(await apiClient.api.settings.$get({}, { init: { signal } }))).settings;

const query = entityQuery('settings', fetchSettings);

export const settingsKey = query.key;
export const useSettings = () => query.useEntity([]);
export const getSettingsState = query.getState;
export const updateSettingsState = query.updateState;
export const prefetchSettings = query.prefetch;
export const invalidateSettings = query.invalidate;

export const useSaveSettings = () =>
  useMutation({
    mutationFn: async (json: SettingsInput) =>
      (await parseApiResponse(await apiClient.api.settings.$patch({ json }))).settings,
    onSuccess: (settings) => {
      updateSettingsState(settings);
      toast.success('Settings saved');
    },
    onError: toastError
  });
