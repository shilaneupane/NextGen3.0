import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import { keepPreviousData } from '@tanstack/react-query';

export const fetchReport = async (
  { signal }: FetchOptions,
  days: number,
  cinemaId?: string
): Promise<Types.Report> =>
  parseApiResponse(
    await apiClient.api.reports.$get(
      { query: { days: String(days), cinemaId } },
      { init: { signal } }
    )
  );

const query = entityQuery('report', fetchReport);

export const reportKey = query.key;
export const useReport = (days: number, cinemaId?: string) =>
  query.useEntity([days, cinemaId], { placeholderData: keepPreviousData });
export const getReportState = query.getState;
export const updateReportState = query.updateState;
export const prefetchReport = query.prefetch;
export const invalidateReport = query.invalidate;
