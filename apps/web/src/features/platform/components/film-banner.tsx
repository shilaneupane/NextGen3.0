'use client';

import { ButtonLink } from '@/components/ui/button';
import { Photo } from '@/components/ui/photo';
import { Certificate } from '@/features/movies/components/certificate';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { TrailerButton } from '@/features/movies/components/trailer-button';
import { useMediaQuery } from '@/hooks/use-media-query';
import { cn, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { formatRuntime } from '@repo/shared';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const TURN_MS = 7_000;
const roundButton =
  'flex size-11 items-center justify-center rounded-full bg-night text-white transition-colors hover:bg-red';

/** The films on sale, one at a time across the top of the home page. */
export function FilmBanner({ movies }: { movies: Types.Movie[] }) {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [resting, setResting] = useState(false);
  const movie = movies[index % movies.length];
  const turning = !stopped && !resting && !reduced && movies.length > 1;

  useEffect(() => {
    if (!turning) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % movies.length), TURN_MS);
    return () => clearInterval(timer);
  }, [turning, movies.length, index]);

  if (!movie) return null;
  const step = (by: number) => setIndex((i) => (i + by + movies.length) % movies.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Films on sale"
      className="in-the-dark bg-night relative h-[clamp(26rem,44vw,37rem)] overflow-hidden text-white"
      onPointerEnter={() => setResting(true)}
      onPointerLeave={() => setResting(false)}
      onFocus={() => setResting(true)}
      onBlur={() => setResting(false)}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: reduced ? 1 : 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <Photo
            src={movie.stillUrl}
            alt=""
            priority={index === 0}
            sizes="100vw"
            className="object-cover"
          />
          <div className="from-night via-night/55 to-night/10 md:from-night/90 md:via-night/50 absolute inset-0 bg-linear-to-t via-45% md:bg-linear-to-r md:via-40% md:to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="container-page relative flex h-full items-end justify-between gap-12 pb-16 md:items-center md:pb-0">
        <div
          key={movie.id}
          className="animate-rise max-w-xl"
          aria-live={turning ? 'off' : 'polite'}
        >
          <h2 className="heading text-[clamp(2rem,1.4rem+2.6vw,3.75rem)] leading-[1.04]">
            {movie.title}
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-white/90">
            <Certificate value={movie.certificate} />
            {joinWords([
              formatRuntime(movie.durationMinutes),
              movie.language,
              movie.genres.slice(0, 2).join(' and ')
            ])}
          </p>
          <p className="mt-3 line-clamp-2 max-w-[52ch] text-lg text-white/90 max-md:hidden">
            {movie.synopsis}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 md:mt-6">
            <ButtonLink href={`/movies/${movie.slug}#times`} size="lg">
              Book now
            </ButtonLink>
            <TrailerButton movie={movie} variant="night" size="lg" />
          </div>
        </div>
        <Link
          key={`${movie.id}-poster`}
          href={`/movies/${movie.slug}`}
          tabIndex={-1}
          aria-hidden
          className="group animate-rise mb-8 w-64 shrink-0 max-lg:hidden xl:w-72"
        >
          <FilmPoster
            film={movie}
            sizes="288px"
            className="shadow-float rounded-lg ring-1 ring-white/15"
          />
        </Link>
      </div>

      {movies.length > 1 ? (
        <div className="absolute inset-x-0 bottom-3 md:bottom-6">
          <div className="container-page flex items-center gap-2 md:justify-end">
            <div className="mr-auto flex md:mr-3">
              {movies.map((m, i) => (
                <button
                  key={m.id}
                  type="button"
                  aria-label={`Show ${m.title}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className="group flex h-11 items-center px-1"
                >
                  <span
                    className={cn(
                      'block h-1 w-7 rounded-full transition-colors',
                      i === index ? 'bg-red' : 'bg-white/45 group-hover:bg-white'
                    )}
                  />
                </button>
              ))}
            </div>
            {reduced ? null : (
              <button
                type="button"
                aria-label={stopped ? 'Start changing films' : 'Stop changing films'}
                onClick={() => setStopped((value) => !value)}
                className={roundButton}
              >
                {stopped ? <Play className="size-4" /> : <Pause className="size-4" />}
              </button>
            )}
            <button
              type="button"
              aria-label="Previous film"
              onClick={() => step(-1)}
              className={roundButton}
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next film"
              onClick={() => step(1)}
              className={roundButton}
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
