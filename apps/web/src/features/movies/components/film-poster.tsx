import { cn } from '@/lib/utils';
import type { TitleLayout } from '@repo/shared';
import Image from 'next/image';

export type PosterFilm = {
  title: string;
  posterUrl: string;
  accent: string;
  titleLayout: TitleLayout;
  director?: string;
};

const GLYPH_WIDTH = 0.74;

const layouts: Record<Exclude<TitleLayout, 'none'>, string> = {
  top: 'justify-start bg-linear-to-b from-black/80 via-black/25 via-40% to-transparent to-65%',
  bottom: 'justify-end bg-linear-to-t from-black/90 via-black/40 via-35% to-transparent to-65%',
  centre: 'justify-center bg-black/35'
};

/** Largest size at which the longest word still fits across the poster. */
const titleSize = (title: string) => {
  const longest = Math.max(...title.split(' ').map((word) => word.length));
  return Math.min(12.5, 86 / (longest * GLYPH_WIDTH));
};

/** A photo with the film's title on it. A finished poster uses the title position "None" and is shown as it is. */
export function FilmPoster({
  film,
  sizes,
  priority,
  className
}: {
  film: PosterFilm;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'bg-night-2 @container relative aspect-[2/3] overflow-hidden rounded-md',
        className
      )}
    >
      {film.posterUrl ? (
        <Image
          src={film.posterUrl}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className="ease-out-expo object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      ) : null}
      {film.titleLayout === 'none' ? null : (
        <div
          aria-hidden
          className={cn(
            'absolute inset-0 flex flex-col items-center gap-[2cqw] px-[6cqw] py-[7cqw] text-center leading-none text-white uppercase',
            layouts[film.titleLayout]
          )}
        >
          <span
            className="leading-[0.98] font-extrabold tracking-[-0.03em] text-balance"
            style={{ color: film.accent, fontSize: `${titleSize(film.title)}cqw` }}
          >
            {film.title}
          </span>
          {film.director ? (
            <span className="text-[3.6cqw] font-medium tracking-[0.02em]">
              Directed by {film.director}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
