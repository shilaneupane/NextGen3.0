import { ButtonLink } from '@/components/ui/button';
import { Certificate } from '@/features/movies/components/certificate';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { cn, formatRating, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { dayAndMonth, formatRuntime, nepalInstant } from '@repo/shared';
import { Star } from 'lucide-react';
import Link from 'next/link';

const CARD_SIZES =
  '(min-width: 1280px) 250px, (min-width: 1024px) 300px, (min-width: 640px) 31vw, 46vw';

export const filmGridClasses =
  'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:gap-5 lg:grid-cols-4 xl:grid-cols-5';

export function FilmCard({ movie, priority }: { movie: Types.Movie; priority?: boolean }) {
  const opens =
    movie.status === 'coming_soon' ? dayAndMonth(nepalInstant(movie.releaseDate, '12:00')) : null;
  return (
    <article className="group/card card card-hover flex h-full flex-col">
      <Link href={`/movies/${movie.slug}`} className="group block">
        <FilmPoster film={movie} sizes={CARD_SIZES} priority={priority} className="rounded-none" />
        <h3 className="group-hover:text-red px-3.5 pt-3.5 text-lg leading-snug font-semibold tracking-tight transition-colors sm:px-4">
          {movie.title}
        </h3>
      </Link>
      <p className="text-ink-soft mt-1 px-3.5 text-sm sm:px-4">
        {joinWords([movie.language, movie.genres[0]])}
      </p>
      <p className="text-ink-soft mt-2 mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 px-3.5 text-sm sm:px-4">
        <Certificate value={movie.certificate} />
        {formatRuntime(movie.durationMinutes)}
        {movie.rating === null ? null : (
          <span className="text-ink flex items-center gap-1 font-medium">
            <Star aria-hidden className="fill-gold text-gold size-3.5" />
            {formatRating(movie.rating)}
            <span className="sr-only"> out of 10</span>
          </span>
        )}
      </p>
      <ButtonLink
        href={opens ? `/movies/${movie.slug}` : `/movies/${movie.slug}#times`}
        variant="outline"
        aria-label={opens ? `${movie.title}, opens ${opens}` : `Book ${movie.title}`}
        className={cn(
          'mx-3.5 mt-auto mb-3.5 sm:mx-4 sm:mb-4',
          !opens &&
            'border-red text-red group-hover/card:bg-red hover:border-red group-hover/card:text-white'
        )}
      >
        {opens ? `Opens ${opens}` : 'Book now'}
      </ButtonLink>
    </article>
  );
}
