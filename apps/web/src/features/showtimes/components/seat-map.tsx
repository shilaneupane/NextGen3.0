'use client';

import { TIER_BACKGROUNDS, TIER_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { formatUsd, parseSeat, rowLetter, seatLabel, tierForRow } from '@repo/shared';
import { X } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';

const MOVES: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1]
};

/** The seats of one screen. Arrow keys move between them. */
export function SeatMap({
  map,
  selected,
  onToggle,
  onPreview
}: {
  map: Types.SeatMap;
  selected: string[];
  onToggle: (seat: string) => void;
  onPreview: (seat: string) => void;
}) {
  const { layout, tiers, takenSeats, open } = map;
  const gridRef = useRef<HTMLDivElement>(null);
  const [focusSeat, setFocusSeat] = useState(
    selected[0] ?? seatLabel(Math.floor(layout.rows / 2), Math.floor(layout.cols / 2))
  );
  const priceOf = (row: number) =>
    tiers.find((t) => t.tier === tierForRow(row, layout))?.priceCents ?? 0;

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = MOVES[event.key];
    const from = parseSeat(focusSeat);
    if (!step || !from) return;
    event.preventDefault();
    let { row, col } = from;
    do {
      row += step[0];
      col += step[1];
      const next = gridRef.current?.querySelector<HTMLButtonElement>(
        `[data-seat="${seatLabel(row, col)}"]`
      );
      if (next) {
        next.focus();
        return;
      }
    } while (row >= 0 && row < layout.rows && col >= 0 && col < layout.cols);
  };

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <div className="text-haze mx-auto w-[78%] text-center text-sm">
        <div aria-hidden className="h-4 rounded-t-[50%] border-t-4 border-white/85" />
        <p>
          Screen<span className="sr-only"> is at the top. Row A is closest to it.</span>
        </p>
      </div>

      <div
        ref={gridRef}
        role="group"
        aria-label="Seats"
        onKeyDown={move}
        className="relative mt-6 space-y-[clamp(4px,0.9vw,8px)] md:mt-8"
      >
        {Array.from({ length: layout.rows }, (_, row) => {
          const tier = tierForRow(row, layout);
          return (
            <div key={row} className="flex items-center gap-[clamp(3px,0.8vw,8px)]">
              <span
                aria-hidden
                className="text-haze w-4 shrink-0 text-center text-sm font-semibold md:w-6"
              >
                {rowLetter(row)}
              </span>
              {Array.from({ length: layout.cols }, (_unused, col) => {
                const seat = seatLabel(row, col);
                if (layout.blockedSeats.includes(seat)) {
                  return <span key={seat} aria-hidden className="aspect-square flex-1" />;
                }
                if (takenSeats.includes(seat)) {
                  return (
                    <span
                      key={seat}
                      aria-hidden
                      className="bg-night-2 text-haze/55 flex aspect-square flex-1 items-center justify-center rounded-[4px]"
                    >
                      <X className="size-1/2" />
                    </span>
                  );
                }
                const chosen = selected.includes(seat);
                return (
                  <button
                    key={seat}
                    type="button"
                    data-seat={seat}
                    disabled={!open}
                    tabIndex={seat === focusSeat ? 0 : -1}
                    aria-pressed={chosen}
                    aria-label={`Seat ${seat}, ${TIER_LABELS[tier]}, ${formatUsd(priceOf(row))}`}
                    onClick={() => {
                      onToggle(seat);
                      onPreview(seat);
                    }}
                    onFocus={() => {
                      setFocusSeat(seat);
                      onPreview(seat);
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') onPreview(seat);
                    }}
                    className={cn(
                      'group text-ink tabular flex aspect-square flex-1 items-center justify-center rounded-[4px] text-[clamp(0.625rem,1.5vw,0.9375rem)] font-bold transition-[background-color,box-shadow] duration-150',
                      chosen
                        ? 'bg-red text-white shadow-[0_0_0_2px_#fff]'
                        : [TIER_BACKGROUNDS[tier], 'hover:shadow-[0_0_0_2px_#fff]']
                    )}
                  >
                    <span className="max-sm:hidden">{col + 1}</span>
                  </button>
                );
              })}
              <span aria-hidden className="w-4 shrink-0 md:w-6" />
            </div>
          );
        })}
      </div>

      <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2">
        {tiers.map(({ tier, priceCents }) => (
          <li key={tier} className="flex items-center gap-2">
            <span aria-hidden className={cn('size-4 rounded-[3px]', TIER_BACKGROUNDS[tier])} />
            {TIER_LABELS[tier]}{' '}
            <span className="tabular font-semibold">{formatUsd(priceCents)}</span>
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span aria-hidden className="bg-red size-4 rounded-[3px] shadow-[0_0_0_2px_#fff]" /> Your
          seats
        </li>
        <li className="text-haze flex items-center gap-2">
          <X aria-hidden className="bg-night-2 size-4 rounded-[3px] p-0.5" /> Taken
        </li>
      </ul>
    </div>
  );
}
