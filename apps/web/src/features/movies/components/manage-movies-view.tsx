'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Badge, EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { useDeleteMovie, useMovies } from '@/features/movies/hooks/use-movies';
import { MOVIE_STATUS_LABELS } from '@/lib/constants';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import { joinWords } from '@/lib/utils';
import { formatRuntime, fullDate, nepalInstant } from '@repo/shared';
import { Plus } from 'lucide-react';

const STATUS_TONES = { now_showing: 'good', coming_soon: 'paid', archived: 'neutral' } as const;

export function ManageMoviesView() {
  const { data: movies, error, refetch } = useMovies('manage');
  const remove = useDeleteMovie();
  const add = (
    <Button onClick={() => dialogHandlers.movieEditor.openWithPayload({})}>
      <Plus /> Add a film
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Films"
        description="Changes show on the website straight away."
        actions={add}
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!movies && !error ? <Skeleton className="h-96" aria-busy /> : null}
      {movies?.length === 0 ? (
        <EmptyState
          title="No films yet"
          description="Add your first film, then give it showtimes."
          action={add}
        />
      ) : null}
      <ul className="divide-rule border-rule divide-y border-y">
        {movies?.map((movie) => (
          <li key={movie.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
            <FilmPoster film={movie} sizes="80px" className="w-16 shrink-0" />
            <div className="min-w-48 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                {movie.title}
                <Badge tone={STATUS_TONES[movie.status]}>{MOVIE_STATUS_LABELS[movie.status]}</Badge>
                {movie.featured ? <Badge tone="warn">On the home page</Badge> : null}
              </p>
              <p className="text-ink-soft">
                {joinWords([
                  movie.certificate,
                  formatRuntime(movie.durationMinutes),
                  movie.genres.join(' / '),
                  `released ${fullDate(nepalInstant(movie.releaseDate, '12:00'))}`
                ])}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                aria-label={`Edit ${movie.title}`}
                onClick={() => dialogHandlers.movieEditor.openWithPayload({ movie })}
              >
                Edit
              </Button>
              {movie.status === 'archived' ? null : (
                <Button
                  variant="danger"
                  size="sm"
                  aria-label={`Delete ${movie.title}`}
                  onClick={() =>
                    confirmAction({
                      title: `Delete ${movie.title}?`,
                      description:
                        'If it has had showtimes it is archived, so old tickets keep its name. Otherwise it is deleted for good.',
                      confirmLabel: 'Delete film',
                      onConfirm: () => remove.mutateAsync(movie.id)
                    })
                  }
                >
                  Delete
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
