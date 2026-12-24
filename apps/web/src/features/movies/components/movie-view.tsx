'use client';

import { ButtonLink } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { Certificate } from '@/features/movies/components/certificate';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { TrailerButton } from '@/features/movies/components/trailer-button';
import { useMovie } from '@/features/movies/hooks/use-movies';
import { ReviewsSection } from '@/features/reviews/components/reviews-section';
import { CinemaTimes } from '@/features/showtimes/components/cinema-times';
import { useBookingDays } from '@/hooks/use-booking-days';
import { formatRating, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { formatRuntime, fullDate, longDay, nepalInstant } from '@repo/shared';
import { Star } from 'lucide-react';
import Image from 'next/image';
import { parseAsString, useQueryState } from 'nuqs';

function Facts({ movie }: { movie: Types.Movie }) {
  const facts: [string, string][] = [
    ['Director', movie.director],
    ['Cast', movie.castNames.join(', ')],
    ['Release', fullDate(nepalInstant(movie.releaseDate, '12:00'))]
  ];
  return (
    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
      {facts
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

function Story({ movie }: { movie: Types.Movie }) {
  return (
    <>
      <p className="mt-4 max-w-[68ch] text-lg leading-relaxed">{movie.synopsis}</p>
      <Facts movie={movie} />
    </>
  );
}

export function MovieView({ slug }: { slug: string }) {
  const days = useBookingDays();
  const [dayParam, setDay] = useQueryState('day', parseAsString.withDefault(''));
  const day = days.includes(dayParam) ? dayParam : (days[0] ?? '');
  const { data: movie, error } = useMovie(slug);

  if (error) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Film not found"
          description={error.message}
          action={<ButtonLink href="/movies">See all films</ButtonLink>}
        />
      </div>
    );
  }
  if (!movie) {
    return (
      <div className="container-page space-y-6 py-10" aria-busy>
        <Skeleton className="aspect-[21/9]" />
        <Skeleton className="h-20 w-2/3" />
      </div>
    );
  }

  return (
    <>
      <section className="in-the-dark bg-night relative h-56 overflow-hidden sm:h-80 lg:h-105">
        {movie.stillUrl ? (
          <Image
            src={movie.stillUrl}
            alt={`A scene from ${movie.title}`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : null}
        {movie.trailerUrl ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
            <TrailerButton movie={movie} size="lg" />
          </div>
        ) : null}
      </section>
      <div className="container-page grid grid-cols-[7.5rem_minmax(0,1fr)] gap-x-5 sm:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-9 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <FilmPoster
          film={movie}
          sizes="(min-width: 1024px) 240px, 190px"
          priority
          className="shadow-float relative -mt-14 self-start sm:-mt-24 lg:-mt-32"
        />
        <div className="pt-5 md:pt-7">
          <h1 className="heading title-xl">{movie.title}</h1>
          <p className="text-ink-soft mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Certificate value={movie.certificate} />
            {joinWords([formatRuntime(movie.durationMinutes), movie.language, ...movie.genres])}
            {movie.rating === null ? null : (
              <a
                href="#reviews"
                className="text-ink flex items-center gap-1 font-semibold underline-offset-4 hover:underline"
              >
                <Star aria-hidden className="fill-gold text-gold size-4" />
                {formatRating(movie.rating)} out of 10
              </a>
            )}
          </p>
          <div className="max-sm:hidden">
            <Story movie={movie} />
          </div>
        </div>
        <div className="col-span-2 mt-5 sm:hidden">
          <Story movie={movie} />
        </div>
      </div>

      <section className="container-page mt-12" id="times">
        <h2 className="heading title-lg mb-4">
          {movie.status === 'coming_soon' ? 'Not showing yet' : 'Times and tickets'}
        </h2>
        {movie.status === 'coming_soon' ? (
          <p className="text-ink-soft max-w-prose text-lg">
            {movie.title} opens on {longDay(nepalInstant(movie.releaseDate, '12:00'))}. Tickets go
            on sale that week.
          </p>
        ) : (
          <CinemaTimes movieId={movie.id} day={day} onDayChange={(value) => void setDay(value)} />
        )}
      </section>

      {movie.status === 'coming_soon' ? null : <ReviewsSection movie={movie} />}
    </>
  );
}
