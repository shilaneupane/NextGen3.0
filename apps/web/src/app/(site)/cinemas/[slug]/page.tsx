import { CinemaView } from '@/features/cinemas/components/cinema-view';
import { cinemaKey, fetchCinema } from '@/features/cinemas/hooks/use-cinemas';
import { getQueryClient } from '@/lib/query-client';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cinema = await fetchCinema({}, slug).catch(() => null);
  return cinema
    ? { title: cinema.name, description: `Films and times at ${cinema.name}, ${cinema.address}.` }
    : { title: 'Cinema not found' };
}

export default async function CinemaPage({ params }: Props) {
  const { slug } = await params;
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: cinemaKey(slug),
    queryFn: () => fetchCinema({}, slug)
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CinemaView slug={slug} />
    </HydrationBoundary>
  );
}
