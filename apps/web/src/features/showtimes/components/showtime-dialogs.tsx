'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, NativeSelect } from '@/components/ui/input';
import { MoneyInput } from '@/components/ui/value-inputs';
import { useMovies } from '@/features/movies/hooks/use-movies';
import {
  useCreateShowtime,
  useUpdateShowtimePrice
} from '@/features/showtimes/hooks/use-showtimes';
import { TIER_LABELS } from '@/lib/constants';
import {
  dialogHandlers,
  type PriceEditorPayload,
  type ShowtimeEditorPayload
} from '@/lib/dialog-handlers';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  clockTime,
  longDay,
  seatPriceCents,
  SEAT_TIERS,
  formatUsd,
  showtimeSchema,
  type ShowtimeInput
} from '@repo/shared';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

const DEFAULT_PRICE_CENTS = 1200;

function TierPrices({ basePriceCents }: { basePriceCents: number }) {
  if (!Number.isFinite(basePriceCents)) return null;
  return (
    <p className="text-ink-soft">
      {SEAT_TIERS.map(
        (tier) => `${TIER_LABELS[tier]} ${formatUsd(seatPriceCents(basePriceCents, tier))}`
      ).join(', ')}
    </p>
  );
}

function ShowtimeForm({ payload }: { payload: ShowtimeEditorPayload }) {
  const { data: movies = [] } = useMovies('manage');
  const create = useCreateShowtime();
  const form = useForm<ShowtimeInput>({
    resolver: zodResolver(showtimeSchema),
    defaultValues: {
      movieId: '',
      screenId: payload.screenId,
      day: payload.day,
      time: payload.time,
      basePriceCents: DEFAULT_PRICE_CENTS
    }
  });
  const { errors } = form.formState;
  return (
    <DialogContent>
      <DialogTitle>Add a show</DialogTitle>
      <DialogDescription>{payload.cinema.name}</DialogDescription>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit((values) =>
          create.mutate(values, { onSuccess: () => dialogHandlers.showtimeEditor.close() })
        )}
      >
        <Field label="Film" htmlFor="show-movie" error={errors.movieId?.message}>
          <NativeSelect
            id="show-movie"
            aria-invalid={Boolean(errors.movieId)}
            {...form.register('movieId')}
          >
            <option value="">Choose a film</option>
            {movies
              .filter((movie) => movie.status !== 'archived')
              .map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.title}
                </option>
              ))}
          </NativeSelect>
        </Field>
        <Field label="Screen" htmlFor="show-screen">
          <NativeSelect id="show-screen" {...form.register('screenId')}>
            {payload.cinema.screens.map((screen) => (
              <option key={screen.id} value={screen.id}>
                {screen.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Day" htmlFor="show-day" error={errors.day?.message}>
            <Input id="show-day" type="date" {...form.register('day')} />
          </Field>
          <Field label="Start" htmlFor="show-time" error={errors.time?.message}>
            <Input id="show-time" type="time" {...form.register('time')} />
          </Field>
        </div>
        <Controller
          control={form.control}
          name="basePriceCents"
          render={({ field }) => (
            <div className="space-y-2">
              <Field
                label="Standard seat price"
                htmlFor="show-price"
                error={errors.basePriceCents?.message}
              >
                <MoneyInput id="show-price" value={field.value} onChange={field.onChange} />
              </Field>
              <TierPrices basePriceCents={field.value} />
            </div>
          )}
        />
        <Button type="submit" className="w-full" disabled={create.isPending}>
          {create.isPending ? 'Adding…' : 'Put on sale'}
        </Button>
      </form>
    </DialogContent>
  );
}

function PriceForm({ payload }: { payload: PriceEditorPayload }) {
  const [cents, setCents] = useState(payload.basePriceCents);
  const update = useUpdateShowtimePrice();
  return (
    <DialogContent>
      <DialogTitle>Change the price</DialogTitle>
      <DialogDescription>
        {payload.movieTitle}, {longDay(payload.startsAt)} at {clockTime(payload.startsAt)}
      </DialogDescription>
      <form
        className="mt-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          update.mutate(
            { id: payload.id, basePriceCents: cents },
            { onSuccess: () => dialogHandlers.priceEditor.close() }
          );
        }}
      >
        <Field label="Standard seat price" htmlFor="new-price">
          <MoneyInput id="new-price" value={cents} onChange={setCents} />
        </Field>
        <TierPrices basePriceCents={cents} />
        <Button
          type="submit"
          className="w-full"
          disabled={update.isPending || !Number.isFinite(cents)}
        >
          Save price
        </Button>
      </form>
    </DialogContent>
  );
}

export function ShowtimeDialogs() {
  return (
    <>
      <Dialog handle={dialogHandlers.showtimeEditor}>
        {({ payload }) =>
          payload ? <ShowtimeForm payload={payload as ShowtimeEditorPayload} /> : null
        }
      </Dialog>
      <Dialog handle={dialogHandlers.priceEditor}>
        {({ payload }) => (payload ? <PriceForm payload={payload as PriceEditorPayload} /> : null)}
      </Dialog>
    </>
  );
}
