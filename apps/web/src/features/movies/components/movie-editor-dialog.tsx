'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Checkbox, Field, Input, NativeSelect, Textarea } from '@/components/ui/input';
import { ListInput } from '@/components/ui/value-inputs';
import { FilmPoster } from '@/features/movies/components/film-poster';
import { useSaveMovie } from '@/features/movies/hooks/use-movies';
import { ImageField } from '@/features/uploads/components/image-field';
import { FORMAT_LABELS, MOVIE_STATUS_LABELS, TITLE_LAYOUT_LABELS } from '@/lib/constants';
import { dialogHandlers, type MovieEditorPayload } from '@/lib/dialog-handlers';
import type { Types } from '@/types';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  dayKey,
  MOVIE_STATUSES,
  movieSchema,
  SCREEN_FORMATS,
  TITLE_LAYOUTS,
  type MovieInput
} from '@repo/shared';
import { Controller, useForm, useWatch } from 'react-hook-form';

const blankMovie = (): MovieInput => ({
  title: '',
  tagline: '',
  synopsis: '',
  genres: [],
  language: 'English',
  durationMinutes: 120,
  certificate: 'PG',
  status: 'coming_soon',
  releaseDate: dayKey(new Date()),
  director: '',
  castNames: [],
  formats: ['Standard'],
  posterUrl: '',
  stillUrl: '',
  trailerUrl: '',
  accent: '#ffffff',
  titleLayout: 'bottom',
  featured: false
});

const toInput = (movie: Types.Movie): MovieInput => movieSchema.parse(movie);

function MovieForm({ payload: { movie } }: { payload: MovieEditorPayload }) {
  const save = useSaveMovie();
  const form = useForm<MovieInput>({
    resolver: zodResolver(movieSchema),
    defaultValues: movie ? toInput(movie) : blankMovie()
  });
  const { errors } = form.formState;
  const [title, posterUrl, accent, titleLayout] = useWatch({
    control: form.control,
    name: ['title', 'posterUrl', 'accent', 'titleLayout']
  });
  const previewUrl = movieSchema.shape.posterUrl.safeParse(posterUrl).success ? posterUrl : '';

  return (
    <DialogContent className="max-w-5xl">
      <DialogTitle>{movie ? 'Edit film' : 'Add a film'}</DialogTitle>
      <form
        noValidate
        className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-[13rem_minmax(0,1fr)]"
        onSubmit={form.handleSubmit((input) =>
          save.mutate(
            { id: movie?.id, input },
            { onSuccess: () => dialogHandlers.movieEditor.close() }
          )
        )}
      >
        <div className="space-y-4 max-md:max-w-52 md:sticky md:top-0 md:self-start">
          <FilmPoster
            film={{ title: title || 'Film title', posterUrl: previewUrl, accent, titleLayout }}
            sizes="210px"
          />
          <p className="text-ink-soft text-sm">This is how the poster looks on the website.</p>
        </div>
        <div className="space-y-5">
          <Field label="Title" htmlFor="movie-title" error={errors.title?.message}>
            <Input
              id="movie-title"
              aria-invalid={Boolean(errors.title)}
              {...form.register('title')}
            />
          </Field>
          <Field
            label="Short line under the title"
            htmlFor="movie-tagline"
            error={errors.tagline?.message}
          >
            <Input id="movie-tagline" {...form.register('tagline')} />
          </Field>
          <Field label="Synopsis" htmlFor="movie-synopsis" error={errors.synopsis?.message}>
            <Textarea
              id="movie-synopsis"
              rows={4}
              aria-invalid={Boolean(errors.synopsis)}
              {...form.register('synopsis')}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Controller
              control={form.control}
              name="genres"
              render={({ field }) => (
                <Field
                  label="Genres"
                  htmlFor="movie-genres"
                  error={errors.genres?.message}
                  hint="Separate with commas"
                >
                  <ListInput id="movie-genres" value={field.value} onChange={field.onChange} />
                </Field>
              )}
            />
            <Field label="Language" htmlFor="movie-language" error={errors.language?.message}>
              <Input id="movie-language" {...form.register('language')} />
            </Field>
            <Field
              label="Running time in minutes"
              htmlFor="movie-duration"
              error={errors.durationMinutes?.message}
            >
              <Input
                id="movie-duration"
                type="number"
                inputMode="numeric"
                {...form.register('durationMinutes', { valueAsNumber: true })}
              />
            </Field>
            <Field
              label="Certificate"
              htmlFor="movie-certificate"
              error={errors.certificate?.message}
            >
              <Input id="movie-certificate" {...form.register('certificate')} />
            </Field>
            <Field label="Status" htmlFor="movie-status">
              <NativeSelect id="movie-status" {...form.register('status')}>
                {MOVIE_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {MOVIE_STATUS_LABELS[status]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Release date" htmlFor="movie-release" error={errors.releaseDate?.message}>
              <Input id="movie-release" type="date" {...form.register('releaseDate')} />
            </Field>
            <Field label="Director" htmlFor="movie-director" error={errors.director?.message}>
              <Input id="movie-director" {...form.register('director')} />
            </Field>
            <Controller
              control={form.control}
              name="castNames"
              render={({ field }) => (
                <Field
                  label="Cast"
                  htmlFor="movie-cast"
                  error={errors.castNames?.message}
                  hint="Separate with commas"
                >
                  <ListInput id="movie-cast" value={field.value} onChange={field.onChange} />
                </Field>
              )}
            />
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Screen types</legend>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
              {SCREEN_FORMATS.map((format) => (
                <label key={format} className="flex min-h-8 items-center gap-2">
                  <Checkbox value={format} {...form.register('formats')} />
                  {FORMAT_LABELS[format]}
                </label>
              ))}
            </div>
            {errors.formats ? (
              <p role="alert" className="text-red text-sm">
                {errors.formats.message}
              </p>
            ) : null}
          </fieldset>
          <Controller
            control={form.control}
            name="posterUrl"
            render={({ field }) => (
              <ImageField
                id="movie-poster"
                label="Poster picture (tall)"
                value={field.value}
                onChange={field.onChange}
                error={errors.posterUrl?.message}
              />
            )}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Title on the poster" htmlFor="movie-layout">
              <NativeSelect id="movie-layout" {...form.register('titleLayout')}>
                {TITLE_LAYOUTS.map((layout) => (
                  <option key={layout} value={layout}>
                    {TITLE_LAYOUT_LABELS[layout]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Title colour" htmlFor="movie-accent" error={errors.accent?.message}>
              <Input
                id="movie-accent"
                type="color"
                className="px-1.5 py-1"
                {...form.register('accent')}
              />
            </Field>
          </div>
          <Controller
            control={form.control}
            name="stillUrl"
            render={({ field }) => (
              <ImageField
                id="movie-still"
                label="Scene picture (wide), shown on the cinema screen"
                value={field.value}
                onChange={field.onChange}
                error={errors.stillUrl?.message}
              />
            )}
          />
          <Field
            label="Trailer link"
            htmlFor="movie-trailer"
            error={errors.trailerUrl?.message}
            hint="A YouTube link plays on the page."
          >
            <Input id="movie-trailer" type="url" {...form.register('trailerUrl')} />
          </Field>
          <label className="flex min-h-8 items-center gap-2.5">
            <Checkbox {...form.register('featured')} />
            Use this film in the seat view on the home page
          </label>
          <div className="border-rule flex justify-end gap-2 border-t pt-5">
            <Button variant="ghost" onClick={() => dialogHandlers.movieEditor.close()}>
              Go back
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : 'Save film'}
            </Button>
          </div>
        </div>
      </form>
    </DialogContent>
  );
}

export function MovieEditorDialog() {
  return (
    <Dialog handle={dialogHandlers.movieEditor}>
      {({ payload }) => (payload ? <MovieForm payload={payload as MovieEditorPayload} /> : null)}
    </Dialog>
  );
}
