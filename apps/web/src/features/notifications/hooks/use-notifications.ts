import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const fetchNotifications = async ({
  signal
}: FetchOptions = {}): Promise<Types.NotificationList> =>
  parseApiResponse(await apiClient.api.notifications.$get({}, { init: { signal } }));

const query = entityQuery('notifications', fetchNotifications);

export const notificationsKey = query.key;
export const useNotifications = (enabled = true) =>
  query.useEntity([], { enabled, refetchInterval: 60_000 });
export const getNotificationsState = query.getState;
export const updateNotificationsState = query.updateState;
export const prefetchNotifications = query.prefetch;
export const invalidateNotifications = query.invalidate;

export const useMarkNotificationsRead = () =>
  useMutation({
    mutationFn: async () => parseApiResponse(await apiClient.api.notifications.read.$post({})),
    onSuccess: (list) => updateNotificationsState(list)
  });
