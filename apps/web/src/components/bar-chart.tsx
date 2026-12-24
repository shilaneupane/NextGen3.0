'use client';

import { cn } from '@/lib/utils';
import { useState } from 'react';

const GRID = [0.5, 1];

export function BarChart({
  data,
  format,
  label
}: {
  data: { key: string; label: string; value: number }[];
  format: (value: number) => string;
  label: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const shown = data[active ?? data.length - 1];
  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-3">
        <span className="text-lg font-semibold">{label}</span>
        {shown ? (
          <span aria-live="polite">
            {shown.label}: <span className="tabular font-semibold">{format(shown.value)}</span>
          </span>
        ) : null}
      </figcaption>
      <div className="border-ink relative mt-5 h-56 border-b-2">
        {GRID.map((share) => (
          <div
            key={share}
            className="border-rule absolute inset-x-0 border-t"
            style={{ bottom: `${share * 100}%` }}
          >
            <span className="bg-paper text-ink-mute tabular absolute top-1 left-0 pr-1 text-sm">
              {format(max * share)}
            </span>
          </div>
        ))}
        <ul className="absolute inset-0 flex items-end gap-[3px] pl-14">
          {data.map((d, i) => (
            <li key={d.key} className="h-full flex-1">
              <button
                type="button"
                aria-label={`${d.label}: ${format(d.value)}`}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="flex h-full w-full items-end"
              >
                <span
                  className={cn(
                    'w-full transition-colors',
                    i === (active ?? data.length - 1) ? 'bg-ink' : 'bg-ink/35'
                  )}
                  style={{ height: `${(d.value / max) * 100}%` }}
                />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="text-ink-mute mt-2 flex justify-between pl-14 text-sm">
        <span>{data[0]?.label}</span>
        <span>{data.at(-1)?.label}</span>
      </div>
    </figure>
  );
}
