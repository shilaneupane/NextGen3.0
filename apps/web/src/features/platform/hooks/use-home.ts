import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';

export const fetchHome = async ({ signal }: FetchOptions = {}): Promise<Types.Home> =>
  parseApiResponse(await apiClient.api.platform.home.$get({}, { init: { signal } }));

const query = entityQuery('home', fetchHome);

export const homeKey = query.key;
export const useHome = () => query.useEntity([]);
export const getHomeState = query.getState;
export const updateHomeState = query.updateState;
export const prefetchHome = query.prefetch;
export const invalidateHome = query.invalidate;
