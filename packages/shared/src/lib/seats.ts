import type { SeatTier } from './constants';
import { TIER_MULTIPLIER } from './constants';

export type SeatLayout = {
  rows: number;
  cols: number;
  premiumRows: number[];
  reclinerRows: number[];
  blockedSeats: string[];
};

export const rowLetter = (row: number) => String.fromCharCode(65 + row);
export const seatLabel = (row: number, col: number) => `${rowLetter(row)}${col + 1}`;

export const parseSeat = (label: string) => {
  const match = /^([A-Z])(\d{1,2})$/.exec(label);
  if (!match?.[1] || !match[2]) return null;
  return { row: match[1].charCodeAt(0) - 65, col: Number(match[2]) - 1 };
};

export const tierForRow = (
  row: number,
  layout: Pick<SeatLayout, 'premiumRows' | 'reclinerRows'>
): SeatTier => {
  if (layout.reclinerRows.includes(row)) return 'recliner';
  if (layout.premiumRows.includes(row)) return 'premium';
  return 'standard';
};

export const seatPriceCents = (basePriceCents: number, tier: SeatTier) =>
  Math.round(basePriceCents * TIER_MULTIPLIER[tier]);

export const seatExists = (label: string, layout: SeatLayout) => {
  const seat = parseSeat(label);
  if (!seat) return false;
  return (
    seat.row >= 0 &&
    seat.row < layout.rows &&
    seat.col >= 0 &&
    seat.col < layout.cols &&
    !layout.blockedSeats.includes(label)
  );
};

export const compareSeats = (a: string, b: string) => {
  const first = parseSeat(a);
  const second = parseSeat(b);
  if (!first || !second) return a.localeCompare(b);
  return first.row - second.row || first.col - second.col;
};

export const sellableSeats = (layout: SeatLayout) =>
  layout.rows * layout.cols - layout.blockedSeats.length;
