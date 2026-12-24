import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';

export const fetchPlatformConfig = async ({
  signal
}: FetchOptions = {}): Promise<Types.PlatformConfig> =>
  parseApiResponse(await apiClient.api.platform.config.$get({}, { init: { signal } }));

const query = entityQuery('platform-config', fetchPlatformConfig);

export const platformConfigKey = query.key;
export const usePlatformConfig = () => query.useEntity([], { staleTime: 5 * 60_000 });
export const getPlatformConfigState = query.getState;
export const updatePlatformConfigState = query.updateState;
export const prefetchPlatformConfig = query.prefetch;
export const invalidatePlatformConfig = query.invalidate;
