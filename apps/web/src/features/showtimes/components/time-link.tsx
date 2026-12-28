'use client';

import { prefetchSeatMap } from '@/features/showtimes/hooks/use-showtimes';
import { FORMAT_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, formatUsd } from '@repo/shared';
import Link from 'next/link';

const FEW_SEATS = 12;

const seatsNote = ({ seatsLeft, basePriceCents }: Types.Showtime) => {
  if (seatsLeft === 0) return 'Sold out';
  return seatsLeft <= FEW_SEATS ? `${seatsLeft} left` : `From ${formatUsd(basePriceCents)}`;
};

const box = 'block w-29 overflow-hidden rounded-md border text-center';

export function TimeLink({ showtime }: { showtime: Types.Showtime }) {
  const soldOut = showtime.seatsLeft === 0;
  const few = !soldOut && showtime.seatsLeft <= FEW_SEATS;
  const content = (
    <>
      <span className="tabular block pt-2 text-xl leading-tight font-bold">
        {clockTime(showtime.startsAt)}
      </span>
      <span className="block text-sm font-medium">{FORMAT_LABELS[showtime.format]}</span>
      <span
        className={cn(
          'bg-mist text-ink-soft mt-1.5 block py-1 text-xs font-medium',
          few && 'bg-warn-soft text-warn'
        )}
      >
        {seatsNote(showtime)}
      </span>
    </>
  );
  if (soldOut) return <span className={cn(box, 'border-rule text-ink-mute')}>{content}</span>;
  return (
    <Link
      href={`/book/${showtime.id}`}
      onPointerEnter={() => void prefetchSeatMap(showtime.id)}
      onFocus={() => void prefetchSeatMap(showtime.id)}
      className={cn(box, 'border-ink/30 hover:border-red hover:text-red transition-colors')}
    >
      {content}
    </Link>
  );
}
