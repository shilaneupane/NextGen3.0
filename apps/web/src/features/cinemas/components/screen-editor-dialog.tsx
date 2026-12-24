'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Field, Input, NativeSelect } from '@/components/ui/input';
import { useSaveScreen } from '@/features/cinemas/hooks/use-cinemas';
import { FORMAT_LABELS, TIER_BACKGROUNDS, TIER_LABELS } from '@/lib/constants';
import { dialogHandlers, type ScreenEditorPayload } from '@/lib/dialog-handlers';
import { cn, pluralize } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  rowLetter,
  SCREEN_FORMATS,
  screenSchema,
  SEAT_TIERS,
  seatExists,
  seatLabel,
  sellableSeats,
  tierForRow,
  type ScreenInput,
  type SeatTier
} from '@repo/shared';
import { useForm, useWatch } from 'react-hook-form';

const BLANK: ScreenInput = {
  name: '',
  format: 'Standard',
  rows: 8,
  cols: 12,
  premiumRows: [3, 4, 5],
  reclinerRows: [6, 7],
  blockedSeats: []
};

const inRange = (value: number, min: number, max: number) =>
  Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : min;

/** Rows and seats left over from a bigger layout are dropped before saving. */
const trimToLayout = (input: ScreenInput): ScreenInput => ({
  ...input,
  premiumRows: input.premiumRows.filter((row) => row < input.rows),
  reclinerRows: input.reclinerRows.filter((row) => row < input.rows),
  blockedSeats: input.blockedSeats.filter((seat) =>
    seatExists(seat, { ...input, blockedSeats: [] })
  )
});

function ScreenForm({ payload: { cinemaId, screen } }: { payload: ScreenEditorPayload }) {
  const save = useSaveScreen();
  const form = useForm<ScreenInput>({
    resolver: zodResolver(screenSchema),
    defaultValues: screen ? screenSchema.parse(screen) : BLANK
  });
  const { errors } = form.formState;
  const [rowsValue, colsValue, premiumRows, reclinerRows, blockedSeats] = useWatch({
    control: form.control,
    name: ['rows', 'cols', 'premiumRows', 'reclinerRows', 'blockedSeats']
  });
  const rows = inRange(rowsValue, 4, 12);
  const cols = inRange(colsValue, 6, 16);
  const layout = trimToLayout({ ...BLANK, rows, cols, premiumRows, reclinerRows, blockedSeats });

  const setTier = (row: number, tier: SeatTier) => {
    const without = (list: number[]) => list.filter((r) => r !== row);
    form.setValue(
      'premiumRows',
      tier === 'premium' ? [...without(premiumRows), row] : without(premiumRows)
    );
    form.setValue(
      'reclinerRows',
      tier === 'recliner' ? [...without(reclinerRows), row] : without(reclinerRows)
    );
  };
  const toggleSeat = (seat: string) =>
    form.setValue(
      'blockedSeats',
      blockedSeats.includes(seat) ? blockedSeats.filter((s) => s !== seat) : [...blockedSeats, seat]
    );

  return (
    <DialogContent className="max-w-4xl">
      <DialogTitle>{screen ? 'Edit screen' : 'Add a screen'}</DialogTitle>
      <form
        noValidate
        className="mt-6 space-y-6"
        onSubmit={form.handleSubmit((input) =>
          save.mutate(
            { cinemaId, screenId: screen?.id, input: trimToLayout(input) },
            { onSuccess: () => dialogHandlers.screenEditor.close() }
          )
        )}
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_9rem_7rem_7rem]">
          <Field label="Name" htmlFor="screen-name" error={errors.name?.message}>
            <Input
              id="screen-name"
              aria-invalid={Boolean(errors.name)}
              {...form.register('name')}
            />
          </Field>
          <Field label="Type" htmlFor="screen-format">
            <NativeSelect id="screen-format" {...form.register('format')}>
              {SCREEN_FORMATS.map((format) => (
                <option key={format} value={format}>
                  {FORMAT_LABELS[format]}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Rows" htmlFor="screen-rows" error={errors.rows?.message}>
            <Input
              id="screen-rows"
              type="number"
              min={4}
              max={12}
              {...form.register('rows', { valueAsNumber: true })}
            />
          </Field>
          <Field label="Seats a row" htmlFor="screen-cols" error={errors.cols?.message}>
            <Input
              id="screen-cols"
              type="number"
              min={6}
              max={16}
              {...form.register('cols', { valueAsNumber: true })}
            />
          </Field>
        </div>
        <div>
          <p className="text-ink-soft mb-3">
            Click a seat to close or open it. {pluralize(sellableSeats(layout), 'seat')} on sale.
          </p>
          <div className="in-the-dark bg-night overflow-x-auto p-4 text-white md:p-6">
            <div className="min-w-130">
              <div aria-hidden className="mx-auto mb-5 h-1.5 w-2/3 bg-white" />
              <div className="space-y-1.5">
                {Array.from({ length: rows }, (_, row) => {
                  const tier = tierForRow(row, layout);
                  return (
                    <div key={row} className="flex items-center gap-1.5">
                      <span aria-hidden className="heading w-5 text-xl">
                        {rowLetter(row)}
                      </span>
                      {Array.from({ length: cols }, (_unused, col) => {
                        const seat = seatLabel(row, col);
                        const closed = blockedSeats.includes(seat);
                        return (
                          <button
                            key={seat}
                            type="button"
                            aria-pressed={closed}
                            aria-label={`Close seat ${seat}`}
                            onClick={() => toggleSeat(seat)}
                            className={cn(
                              'text-ink h-7 flex-1 rounded-t-[32%] rounded-b-[2px] text-xs font-bold',
                              closed ? 'border-haze border' : TIER_BACKGROUNDS[tier]
                            )}
                          >
                            {closed ? null : col + 1}
                          </button>
                        );
                      })}
                      <NativeSelect
                        aria-label={`Class of row ${rowLetter(row)}`}
                        value={tier}
                        onChange={(e) => {
                          const next = SEAT_TIERS.find((t) => t === e.target.value);
                          if (next) setTier(row, next);
                        }}
                        className="ml-2 h-9 w-30 text-sm"
                      >
                        {SEAT_TIERS.map((t) => (
                          <option key={t} value={t}>
                            {TIER_LABELS[t]}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => dialogHandlers.screenEditor.close()}>
            Go back
          </Button>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : 'Save screen'}
          </Button>
        </div>
      </form>
    </DialogContent>
  );
}

export function ScreenEditorDialog() {
  return (
    <Dialog handle={dialogHandlers.screenEditor}>
      {({ payload }) => (payload ? <ScreenForm payload={payload as ScreenEditorPayload} /> : null)}
    </Dialog>
  );
}
