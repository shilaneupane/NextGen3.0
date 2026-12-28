import { Hydrated } from '@/components/layouts/hydrated';
import { MovieView } from '@/features/movies/components/movie-view';
import { fetchMovie, movieKey } from '@/features/movies/hooks/use-movies';
import type { Metadata } from 'next';

/** Made on the first visit, then renewed at most once a minute. */
export const revalidate = 60;
export const generateStaticParams = () => [];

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
  return (
    <Hydrated queries={[{ queryKey: movieKey(slug), queryFn: () => fetchMovie({}, slug) }]}>
      <MovieView slug={slug} />
    </Hydrated>
  );
}
