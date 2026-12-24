'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { useCreatePromo } from '@/features/promos/hooks/use-promos';
import { dialogHandlers } from '@/lib/dialog-handlers';
import { zodResolver } from '@hookform/resolvers/zod';
import { nepalInstant, promoSchema, type PromoInput } from '@repo/shared';
import { useForm } from 'react-hook-form';

/** Untouched fields arrive as null, and cleared ones as an empty string. */
const toNumberOrNull = (value: string | null) => (value ? Number(value) : null);
/** The code works until the end of the chosen day in Nepal. */
const toEndOfDay = (value: string | null) =>
  value ? nepalInstant(value, '23:59').toISOString() : null;

function PromoForm() {
  const create = useCreatePromo();
  const form = useForm<PromoInput>({
    resolver: zodResolver(promoSchema),
    defaultValues: { code: '', label: '', percentOff: 10, maxRedemptions: null, expiresAt: null }
  });
  const { errors } = form.formState;
  return (
    <DialogContent>
      <DialogTitle>Add a code</DialogTitle>
      <form
        noValidate
        className="mt-6 space-y-5"
        onSubmit={form.handleSubmit((values) =>
          create.mutate(values, { onSuccess: () => dialogHandlers.promoEditor.close() })
        )}
      >
        <div className="grid grid-cols-[1fr_8rem] gap-4">
          <Field label="Code" htmlFor="promo-code" error={errors.code?.message}>
            <Input
              id="promo-code"
              autoComplete="off"
              aria-invalid={Boolean(errors.code)}
              {...form.register('code', { setValueAs: (value: string) => value.toUpperCase() })}
              className="uppercase"
            />
          </Field>
          <Field label="Percent off" htmlFor="promo-percent" error={errors.percentOff?.message}>
            <Input
              id="promo-percent"
              type="number"
              min={1}
              max={100}
              {...form.register('percentOff', { valueAsNumber: true })}
            />
          </Field>
        </div>
        <Field label="What customers see" htmlFor="promo-label" error={errors.label?.message}>
          <Input
            id="promo-label"
            placeholder="20% off your order"
            aria-invalid={Boolean(errors.label)}
            {...form.register('label')}
          />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field
            label="Most uses"
            htmlFor="promo-max"
            error={errors.maxRedemptions?.message}
            hint="Empty for no limit"
          >
            <Input
              id="promo-max"
              type="number"
              min={1}
              {...form.register('maxRedemptions', { setValueAs: toNumberOrNull })}
            />
          </Field>
          <Field label="Last day" htmlFor="promo-expiry" hint="Empty for no end">
            <Input
              id="promo-expiry"
              type="date"
              {...form.register('expiresAt', { setValueAs: toEndOfDay })}
            />
          </Field>
        </div>
        <Button type="submit" className="w-full" disabled={create.isPending}>
          {create.isPending ? 'Adding…' : 'Add code'}
        </Button>
      </form>
    </DialogContent>
  );
}

export function PromoEditorDialog() {
  return (
    <Dialog handle={dialogHandlers.promoEditor}>
      <PromoForm />
    </Dialog>
  );
}
