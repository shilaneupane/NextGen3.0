'use client';

import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/input';
import { ErrorState, Skeleton } from '@/components/ui/misc';
import { useSnacks } from '@/features/snacks/hooks/use-snacks';
import { changeQty, linePriceCents, splitTrending } from '@/features/snacks/lib';
import type { Types } from '@/types';
import { formatUsd, SNACK_CATEGORIES, type SnackLineInput } from '@repo/shared';
import { Minus, Plus } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

function SnackOption({
  snack,
  lines,
  onChange
}: {
  snack: Types.Snack;
  lines: SnackLineInput[];
  onChange: (lines: SnackLineInput[]) => void;
}) {
  const [size, setSize] = useState(snack.sizes[0]?.label ?? '');
  const [flavour, setFlavour] = useState(snack.flavours[0] ?? '');
  const item = { snackId: snack.id, size, flavour };
  const qty =
    lines.find((l) => l.snackId === snack.id && l.size === size && l.flavour === flavour)?.qty ?? 0;
  const change = (by: number) => onChange(changeQty(lines, item, by));

  return (
    <li className="card text-ink flex flex-col">
      <div className="bg-mist relative aspect-[2/1] overflow-hidden sm:aspect-[4/3]">
        {snack.imageUrl ? (
          <Image
            src={snack.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 300px, 50vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h4 className="flex items-baseline justify-between gap-3 text-lg leading-snug font-semibold">
            {snack.name}
            <span className="tabular">{formatUsd(linePriceCents(snack, size))}</span>
          </h4>
          <p className="text-ink-soft mt-1 text-sm">{snack.description}</p>
        </div>
        <div className="mt-auto grid gap-2">
          {snack.sizes.length > 1 ? (
            <NativeSelect
              aria-label={`Size of ${snack.name}`}
              value={size}
              onChange={(e) => setSize(e.target.value)}
            >
              {snack.sizes.map((s) => (
                <option key={s.label}>{s.label}</option>
              ))}
            </NativeSelect>
          ) : null}
          {snack.flavours.length > 1 ? (
            <NativeSelect
              aria-label={`Flavour of ${snack.name}`}
              value={flavour}
              onChange={(e) => setFlavour(e.target.value)}
            >
              {snack.flavours.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </NativeSelect>
          ) : null}
          {qty ? (
            <div className="bg-ink/8 flex h-11 items-center justify-between rounded-md">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove one ${snack.name}`}
                onClick={() => change(-1)}
              >
                <Minus />
              </Button>
              <span aria-live="polite" className="tabular font-semibold">
                {qty}
                <span className="sr-only"> in your order</span>
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Add one more ${snack.name}`}
                onClick={() => change(1)}
              >
                <Plus />
              </Button>
            </div>
          ) : (
            <Button variant="ink" onClick={() => change(1)}>
              Add
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export function SnackPicker({
  lines,
  onChange
}: {
  lines: SnackLineInput[];
  onChange: (lines: SnackLineInput[]) => void;
}) {
  const { data: snacks, error, refetch } = useSnacks();
  if (error) return <ErrorState message={error.message} onRetry={() => void refetch()} />;
  if (!snacks) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy>
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-90 bg-white/10" />
        ))}
      </div>
    );
  }
  const onSale = SNACK_CATEGORIES.flatMap((category) =>
    snacks.filter((snack) => snack.category === category && snack.available)
  );
  return (
    <div className="space-y-10">
      {splitTrending(onSale).map(({ title, items }) => (
        <section key={title} aria-label={title}>
          <h3 className="heading title-md mb-4">{title}</h3>
          <ul className="stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((snack) => (
              <SnackOption key={snack.id} snack={snack} lines={lines} onChange={onChange} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
