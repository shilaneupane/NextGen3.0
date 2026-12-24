import type { Types } from '@/types';
import type { SnackLineInput } from '@repo/shared';

const MAX_PER_LINE = 10;

const sameLine = (a: SnackLineInput, b: Omit<SnackLineInput, 'qty'>) =>
  a.snackId === b.snackId && a.size === b.size && a.flavour === b.flavour;

/** Adds or removes from a line of the basket. A line that reaches zero is dropped. */
export const changeQty = (
  lines: SnackLineInput[],
  item: Omit<SnackLineInput, 'qty'>,
  by: number
) => {
  const current = lines.find((line) => sameLine(line, item))?.qty ?? 0;
  const qty = Math.min(MAX_PER_LINE, current + by);
  if (!current) return qty > 0 ? [...lines, { ...item, qty }] : lines;
  return lines
    .map((line) => (sameLine(line, item) ? { ...line, qty } : line))
    .filter((line) => line.qty > 0);
};

export const linePriceCents = (snack: Types.Snack, size: string) =>
  snack.basePriceCents + (snack.sizes.find((s) => s.label === size)?.deltaCents ?? 0);

/** The best sellers first, then the rest of the menu. */
export const splitTrending = (snacks: Types.Snack[]) =>
  [
    { title: 'Trending snacks', items: snacks.filter((snack) => snack.trending) },
    { title: 'More to choose from', items: snacks.filter((snack) => !snack.trending) }
  ].filter(({ items }) => items.length);
