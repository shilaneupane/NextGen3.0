'use client';

import { ButtonLink, buttonVariants } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { Photo } from '@/components/ui/photo';
import { Certificate } from '@/features/movies/components/certificate';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { TrailerButton } from '@/features/movies/components/trailer-button';
import { useMovie } from '@/features/movies/hooks/use-movies';
import { ReviewsSection } from '@/features/reviews/components/reviews-section';
import { DayTimes } from '@/features/showtimes/components/day-times';
import { formatRating, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { formatRuntime, fullDate, longDay, nepalInstant } from '@repo/shared';
import { Star } from 'lucide-react';

function Facts({ movie }: { movie: Types.Movie }) {
  const facts: [string, string][] = [
    ['Director', movie.director],
    ['Cast', movie.castNames.join(', ')],
    ['Release', fullDate(nepalInstant(movie.releaseDate, '12:00'))]
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
      {facts
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-haze">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

/** The film's own picture fills the dark, with the poster and everything about the film on it. */
function FilmHero({ movie }: { movie: Types.Movie }) {
  return (
    <section className="in-the-dark bg-night relative isolate overflow-hidden text-white">
      <div className="absolute inset-x-0 top-0 -z-10 h-72 md:inset-y-0 md:left-1/4 md:h-auto">
        <Photo src={movie.stillUrl} alt="" priority sizes="100vw" className="object-cover" />
        <div className="to-night from-night/30 md:from-night md:via-night/70 md:to-night/20 absolute inset-0 bg-linear-to-b md:bg-linear-to-r" />
      </div>
      <div className="container-page grid grid-cols-[7.5rem_minmax(0,1fr)] items-end gap-x-5 gap-y-6 pt-28 pb-9 sm:grid-cols-[11rem_minmax(0,1fr)] md:items-center md:gap-x-11 md:py-14 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <FilmPoster
          film={movie}
          sizes="(min-width: 1024px) 272px, 176px"
          priority
          className="shadow-float ring-1 ring-white/15 md:row-span-2"
        />
        <div className="md:self-end">
          <h1 className="heading text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] leading-[1.06] font-extrabold">
            {movie.title}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-white/85">
            <Certificate value={movie.certificate} />
            {joinWords([formatRuntime(movie.durationMinutes), movie.language, ...movie.genres])}
          </p>
          {movie.rating === null ? null : (
            <a
              href="#reviews"
              className="mt-2 inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
            >
              <Star aria-hidden className="fill-gold text-gold size-4" />
              {formatRating(movie.rating)} out of 10
            </a>
          )}
        </div>
        <div className="col-span-2 max-w-[62ch] space-y-5 md:col-span-1 md:col-start-2 md:self-start">
          <p className="text-lg text-white/90">{movie.synopsis}</p>
          <Facts movie={movie} />
          <div className="flex flex-wrap gap-3 pt-1">
            {movie.status === 'now_showing' ? (
              <a href="#times" className={buttonVariants({ size: 'lg' })}>
                Choose a time
              </a>
            ) : null}
            <TrailerButton movie={movie} variant="night" size="lg" />
          </div>
        </div>
      </div>
    </section>
  );
}

export function MovieView({ slug }: { slug: string }) {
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
      <FilmHero movie={movie} />

      <section className="container-page mt-10 md:mt-12" id="times">
        <h2 className="heading title-lg mb-4">
          {movie.status === 'coming_soon' ? 'Not showing yet' : 'Times and tickets'}
        </h2>
        {movie.status === 'coming_soon' ? (
          <p className="text-ink-soft max-w-prose text-lg">
            {movie.title} opens on {longDay(nepalInstant(movie.releaseDate, '12:00'))}. Tickets go
            on sale that week.
          </p>
        ) : (
          <DayTimes movieId={movie.id} />
        )}
      </section>

      {movie.status === 'coming_soon' ? null : <ReviewsSection movie={movie} />}
    </>
  );
}
