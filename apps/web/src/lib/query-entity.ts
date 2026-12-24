import { getQueryClient } from '@/lib/query-client';
import type { FetchOptions } from '@/lib/utils';
import { useQuery, type UseQueryOptions } from '@tanstack/react-query';

/** The same set of query helpers for every entity, so each hook file only says what it fetches. */
export const entityQuery = <T, P extends unknown[]>(
  name: string,
  fetcher: (options: FetchOptions, ...params: P) => Promise<T>
) => {
  const key = (...params: P) => [name, ...params] as const;
  const useEntity = (params: P, options?: Partial<UseQueryOptions<T>>) =>
    useQuery<T>({
      queryKey: key(...params),
      queryFn: ({ signal }) => fetcher({ signal }, ...params),
      ...options
    });
  return {
    key,
    useEntity,
    getState: (...params: P) => getQueryClient().getQueryData<T>(key(...params)),
    updateState: (value: T, ...params: P) =>
      getQueryClient().setQueryData<T>(key(...params), () => value),
    prefetch: (...params: P) =>
      getQueryClient().prefetchQuery({
        queryKey: key(...params),
        queryFn: ({ signal }) => fetcher({ signal }, ...params)
      }),
    /** Marks every variant of this entity as out of date. */
    invalidate: () => getQueryClient().invalidateQueries({ queryKey: [name] })
  };
};
