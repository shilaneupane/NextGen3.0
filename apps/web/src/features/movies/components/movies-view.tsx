'use client';

import { PageTitle } from '@/components/layouts/page-title';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { FilmCard, filmGridClasses } from '@/features/movies/components/film-card';
import { useMovies } from '@/features/movies/hooks/use-movies';
import { FORMAT_LABELS, MOVIE_STATUS_LABELS } from '@/lib/constants';
import { cn, pluralize } from '@/lib/utils';
import { SCREEN_FORMATS } from '@repo/shared';
import { Search } from 'lucide-react';
import { parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

const STATUSES = ['now_showing', 'coming_soon'] as const;

export function MoviesView() {
  const { data: movies, error, refetch } = useMovies();
  const [filters, setFilters] = useQueryStates({
    q: parseAsString.withDefault(''),
    status: parseAsStringLiteral(STATUSES).withDefault('now_showing'),
    genre: parseAsString.withDefault(''),
    format: parseAsStringLiteral(SCREEN_FORMATS)
  });

  const inStatus = movies?.filter((m) => m.status === filters.status) ?? [];
  const genres = [...new Set(inStatus.flatMap((m) => m.genres))].sort();
  const needle = filters.q.trim().toLowerCase();
  const found = inStatus.filter(
    (m) =>
      (!filters.genre || m.genres.includes(filters.genre)) &&
      (!filters.format || m.formats.includes(filters.format)) &&
      (!needle ||
        [m.title, m.director, ...m.castNames, ...m.genres].some((text) =>
          text.toLowerCase().includes(needle)
        ))
  );
  const filtered = Boolean(needle || filters.genre || filters.format);
  const clear = () => void setFilters({ q: null, genre: null, format: null });

  return (
    <>
      <PageTitle title="Films" />
      <section aria-label="Find a film" className="container-page mt-5">
        <div className="border-rule flex gap-7 border-b" role="group" aria-label="Which films">
          {STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filters.status === status}
              onClick={() => void setFilters({ status, genre: null, format: null })}
              className={cn(
                'heading title-md -mb-px border-b-[3px] pt-2 pb-3 transition-colors',
                filters.status === status
                  ? 'border-red text-ink'
                  : 'text-ink-mute hover:text-ink border-transparent'
              )}
            >
              {MOVIE_STATUS_LABELS[status]}
            </button>
          ))}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-[minmax(0,1fr)_11rem_11rem]">
          <div className="relative max-sm:col-span-2">
            <Search
              aria-hidden
              className="text-ink-mute absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2"
            />
            <Input
              type="search"
              aria-label="Search films"
              placeholder="Search by film, actor or director"
              value={filters.q}
              onChange={(e) => void setFilters({ q: e.target.value || null })}
              className="pl-10"
            />
          </div>
          <NativeSelect
            aria-label="Genre"
            value={filters.genre}
            onChange={(e) => void setFilters({ genre: e.target.value || null })}
          >
            <option value="">Any genre</option>
            {genres.map((genre) => (
              <option key={genre}>{genre}</option>
            ))}
          </NativeSelect>
          <NativeSelect
            aria-label="Screen"
            value={filters.format ?? ''}
            onChange={(e) =>
              void setFilters({
                format: SCREEN_FORMATS.find((format) => format === e.target.value) ?? null
              })
            }
          >
            <option value="">Any screen</option>
            {SCREEN_FORMATS.map((format) => (
              <option key={format} value={format}>
                {FORMAT_LABELS[format]}
              </option>
            ))}
          </NativeSelect>
        </div>
      </section>
      <section className="container-page mt-8" aria-live="polite">
        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : !movies ? (
          <div className={filmGridClasses} aria-busy>
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-[2/3]" />
            ))}
          </div>
        ) : found.length ? (
          <>
            {filtered ? (
              <p className="text-ink-soft mb-6">
                {pluralize(found.length, 'film')} found.{' '}
                <button
                  type="button"
                  onClick={clear}
                  className="text-ink font-semibold underline underline-offset-4"
                >
                  Show all
                </button>
              </p>
            ) : null}
            <ul className={cn('stagger', filmGridClasses)}>
              {found.map((movie, i) => (
                <li key={movie.id}>
                  <FilmCard movie={movie} priority={i < 5} />
                </li>
              ))}
            </ul>
          </>
        ) : (
          <EmptyState
            title="No films match"
            description="Try a different word, or remove a filter."
            action={
              <Button variant="outline" onClick={clear}>
                Show all films
              </Button>
            }
          />
        )}
      </section>
    </>
  );
}
