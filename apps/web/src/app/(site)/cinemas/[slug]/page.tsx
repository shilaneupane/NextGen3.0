import { Hydrated } from '@/components/layouts/hydrated';
import { CinemaView } from '@/features/cinemas/components/cinema-view';
import { cinemaKey, fetchCinema } from '@/features/cinemas/hooks/use-cinemas';
import type { Metadata } from 'next';

/** Made on the first visit, then renewed at most once a minute. */
export const revalidate = 60;
export const generateStaticParams = () => [];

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
  return (
    <Hydrated queries={[{ queryKey: cinemaKey(slug), queryFn: () => fetchCinema({}, slug) }]}>
      <CinemaView slug={slug} />
    </Hydrated>
  );
}
