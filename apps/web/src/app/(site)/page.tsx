import { HomeView } from '@/features/platform/components/home-view';
import { fetchHome, homeKey } from '@/features/platform/hooks/use-home';
import { getQueryClient } from '@/lib/query-client';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({ queryKey: homeKey(), queryFn: () => fetchHome() });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeView />
    </HydrationBoundary>
  );
}
