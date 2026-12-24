'use client';

import { Input } from '@/components/ui/input';
import { useState, type ComponentProps } from 'react';

type Base = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'>;

/** Shows dollars and keeps cents, so a price is never rounded by accident. */
export function MoneyInput({
  value,
  onChange,
  ...props
}: Base & { value: number; onChange: (cents: number) => void }) {
  const [text, setText] = useState(Number.isFinite(value) ? (value / 100).toFixed(2) : '');
  return (
    <div className="relative">
      <span aria-hidden className="text-ink-mute absolute top-1/2 left-3 -translate-y-1/2">
        $
      </span>
      <Input
        {...props}
        inputMode="decimal"
        value={text}
        className="tabular pl-7"
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.trim() ? Math.round(Number(e.target.value) * 100) : Number.NaN);
        }}
      />
    </div>
  );
}

const toList = (text: string) =>
  text
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

/** A list typed as words separated by commas. */
export function ListInput({
  value,
  onChange,
  ...props
}: Base & { value: string[]; onChange: (items: string[]) => void }) {
  const [text, setText] = useState(value.join(', '));
  return (
    <Input
      {...props}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(toList(e.target.value));
      }}
    />
  );
}
