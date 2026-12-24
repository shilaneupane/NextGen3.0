'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, NativeSelect, Textarea } from '@/components/ui/input';
import { ListInput, MoneyInput } from '@/components/ui/value-inputs';
import { useSaveSnack } from '@/features/snacks/hooks/use-snacks';
import { ImageField } from '@/features/uploads/components/image-field';
import { dialogHandlers, type SnackEditorPayload } from '@/lib/dialog-handlers';
import { zodResolver } from '@hookform/resolvers/zod';
import { SNACK_CATEGORIES, snackSchema, type SnackInput } from '@repo/shared';
import { X } from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';

const MAX_SIZES = 5;

const BLANK: SnackInput = {
  name: '',
  category: 'Popcorn',
  description: '',
  basePriceCents: 500,
  sizes: [{ label: 'Regular', deltaCents: 0 }],
  flavours: [],
  imageUrl: '',
  available: true
};

function SnackForm({ payload: { snack } }: { payload: SnackEditorPayload }) {
  const save = useSaveSnack();
  const form = useForm<SnackInput>({
    resolver: zodResolver(snackSchema),
    defaultValues: snack ? snackSchema.parse(snack) : BLANK
  });
  const sizes = useFieldArray({ control: form.control, name: 'sizes' });
  const { errors } = form.formState;
  return (
    <DialogContent wide>
      <DialogTitle>{snack ? 'Edit snack' : 'Add a snack'}</DialogTitle>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit((input) =>
          save.mutate(
            { id: snack?.id, input },
            { onSuccess: () => dialogHandlers.snackEditor.close() }
          )
        )}
      >
        <div className="grid gap-5 sm:grid-cols-[1fr_9rem_8rem]">
          <Field label="Name" htmlFor="snack-name" error={errors.name?.message}>
            <Input id="snack-name" aria-invalid={Boolean(errors.name)} {...form.register('name')} />
          </Field>
          <Field label="Section" htmlFor="snack-category">
            <NativeSelect id="snack-category" {...form.register('category')}>
              {SNACK_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </NativeSelect>
          </Field>
          <Controller
            control={form.control}
            name="basePriceCents"
            render={({ field }) => (
              <Field label="Price" htmlFor="snack-price" error={errors.basePriceCents?.message}>
                <MoneyInput id="snack-price" value={field.value} onChange={field.onChange} />
              </Field>
            )}
          />
        </div>
        <Field label="Description" htmlFor="snack-description" error={errors.description?.message}>
          <Textarea id="snack-description" rows={2} {...form.register('description')} />
        </Field>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Sizes and how much each adds to the price</legend>
          {sizes.fields.map((row, i) => (
            <div key={row.id} className="grid grid-cols-[minmax(0,1fr)_7.5rem_2.75rem] gap-2">
              <Input aria-label={`Size ${i + 1}`} {...form.register(`sizes.${i}.label`)} />
              <Controller
                control={form.control}
                name={`sizes.${i}.deltaCents`}
                render={({ field }) => (
                  <MoneyInput
                    aria-label={`Extra price of size ${i + 1}`}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove size ${i + 1}`}
                disabled={sizes.fields.length === 1}
                onClick={() => sizes.remove(i)}
              >
                <X />
              </Button>
            </div>
          ))}
          {errors.sizes ? (
            <p role="alert" className="text-red text-sm">
              Give every size a name and an amount.
            </p>
          ) : null}
          {sizes.fields.length < MAX_SIZES ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => sizes.append({ label: '', deltaCents: 0 })}
            >
              Add a size
            </Button>
          ) : null}
        </fieldset>
        <Controller
          control={form.control}
          name="flavours"
          render={({ field }) => (
            <Field
              label="Flavours"
              htmlFor="snack-flavours"
              error={errors.flavours?.message}
              hint="Separate with commas, or leave empty"
            >
              <ListInput id="snack-flavours" value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <ImageField
              id="snack-image"
              label="Picture"
              value={field.value}
              onChange={field.onChange}
              error={errors.imageUrl?.message}
            />
          )}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => dialogHandlers.snackEditor.close()}>
            Go back
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save snack'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

export function SnackEditorDialog() {
  return (
    <Dialog handle={dialogHandlers.snackEditor}>
      {({ payload }) => (payload ? <SnackForm payload={payload as SnackEditorPayload} /> : null)}
    </Dialog>
  );
}
