import { POINTS_PER_DOLLAR } from './constants';
import { toDate, type DateInput } from './time';

export type PriceRules = { feePercent: number; taxPercent: number };

export type PriceBreakdown = {
  subtotalCents: number;
  discountCents: number;
  feeCents: number;
  taxCents: number;
  totalCents: number;
};

const percentOf = (cents: number, percent: number) => Math.round((cents * percent) / 100);

export const priceOrder = (
  subtotalCents: number,
  { feePercent, taxPercent }: PriceRules,
  discountPercent = 0
): PriceBreakdown => {
  const discountCents = percentOf(subtotalCents, discountPercent);
  const taxable = subtotalCents - discountCents;
  const feeCents = percentOf(taxable, feePercent);
  const taxCents = percentOf(taxable, taxPercent);
  return {
    subtotalCents,
    discountCents,
    feeCents,
    taxCents,
    totalCents: taxable + feeCents + taxCents
  };
};

export const pointsFor = (cents: number) => Math.round((cents / 100) * POINTS_PER_DOLLAR);

export type CancellationRules = {
  freeCancelHours: number;
  partialCancelHours: number;
  partialRefundPercent: number;
};

export const refundPercentAt = (
  startsAt: DateInput,
  rules: CancellationRules,
  now = new Date()
) => {
  const hours = (toDate(startsAt).getTime() - now.getTime()) / 3_600_000;
  if (hours >= rules.freeCancelHours) return 100;
  if (hours >= rules.partialCancelHours) return rules.partialRefundPercent;
  return 0;
};
