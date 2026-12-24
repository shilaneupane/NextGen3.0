'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { ListInput } from '@/components/ui/value-inputs';
import { useSaveCinema } from '@/features/cinemas/hooks/use-cinemas';
import { ImageField } from '@/features/uploads/components/image-field';
import { dialogHandlers, type CinemaEditorPayload } from '@/lib/dialog-handlers';
import { zodResolver } from '@hookform/resolvers/zod';
import { cinemaSchema, type CinemaInput } from '@repo/shared';
import { Controller, useForm } from 'react-hook-form';

const BLANK: CinemaInput = {
  name: '',
  city: '',
  address: '',
  amenities: [],
  imageUrl: '',
  active: true
};

function CinemaForm({ payload: { cinema } }: { payload: CinemaEditorPayload }) {
  const save = useSaveCinema();
  const form = useForm<CinemaInput>({
    resolver: zodResolver(cinemaSchema),
    defaultValues: cinema ? cinemaSchema.parse(cinema) : BLANK
  });
  const { errors } = form.formState;
  return (
    <DialogContent wide>
      <DialogTitle>{cinema ? 'Edit cinema' : 'Add a cinema'}</DialogTitle>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit((input) =>
          save.mutate(
            { id: cinema?.id, input },
            { onSuccess: () => dialogHandlers.cinemaEditor.close() }
          )
        )}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" htmlFor="cinema-name" error={errors.name?.message}>
            <Input
              id="cinema-name"
              aria-invalid={Boolean(errors.name)}
              {...form.register('name')}
            />
          </Field>
          <Field label="City" htmlFor="cinema-city" error={errors.city?.message}>
            <Input
              id="cinema-city"
              aria-invalid={Boolean(errors.city)}
              {...form.register('city')}
            />
          </Field>
        </div>
        <Field label="Address" htmlFor="cinema-address" error={errors.address?.message}>
          <Input
            id="cinema-address"
            aria-invalid={Boolean(errors.address)}
            {...form.register('address')}
          />
        </Field>
        <Controller
          control={form.control}
          name="amenities"
          render={({ field }) => (
            <Field
              label="What it has"
              htmlFor="cinema-amenities"
              error={errors.amenities?.message}
              hint="Separate with commas, for example: Recliners, Free parking"
            >
              <ListInput id="cinema-amenities" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <ImageField
              id="cinema-image"
              label="Picture"
              value={field.value}
              onChange={field.onChange}
              error={errors.imageUrl?.message}
            />
          )}
        />
        <Controller
          control={form.control}
          name="active"
          render={({ field }) => (
            <label className="flex items-center gap-3">
              <Switch checked={field.value} onCheckedChange={field.onChange} />
              Show this cinema on the website
            </label>
          )}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => dialogHandlers.cinemaEditor.close()}>
            Go back
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save cinema'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

export function CinemaEditorDialog() {
  return (
    <Dialog handle={dialogHandlers.cinemaEditor}>
      {({ payload }) => (payload ? <CinemaForm payload={payload as CinemaEditorPayload} /> : null)}
    </Dialog>
  );
}
