import { MovieView } from '@/features/movies/components/movie-view';
import { fetchMovie, movieKey } from '@/features/movies/hooks/use-movies';
import { getQueryClient } from '@/lib/query-client';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const movie = await fetchMovie({}, slug).catch(() => null);
  if (!movie) return { title: 'Film not found' };
  return {
    title: movie.title,
    description: movie.synopsis,
    openGraph: { images: movie.stillUrl ? [movie.stillUrl] : [] }
  };
}

export default async function MoviePage({ params }: Props) {
  const { slug } = await params;
  const queryClient = getQueryClient();
  await queryClient.prefetchQuery({
    queryKey: movieKey(slug),
    queryFn: () => fetchMovie({}, slug)
  });
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MovieView slug={slug} />
    </HydrationBoundary>
  );
}
