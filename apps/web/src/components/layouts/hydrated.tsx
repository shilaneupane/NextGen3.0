import { getQueryClient } from '@/lib/query-client';
import { dehydrate, HydrationBoundary, type QueryKey } from '@tanstack/react-query';
import type { ReactNode } from 'react';

type Query = { queryKey: QueryKey; queryFn: () => Promise<unknown> };

/** Loads what a page needs on the server, so it arrives filled in. */
export async function Hydrated({ queries, children }: { queries: Query[]; children: ReactNode }) {
  const queryClient = getQueryClient();
  await Promise.all(queries.map((query) => queryClient.prefetchQuery(query)));
  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
