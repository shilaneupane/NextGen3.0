import { cn } from '@/lib/utils';
import { formatUsd, type PriceBreakdown } from '@repo/shared';

export function PriceLines({
  breakdown,
  promoCode,
  className,
  totalLabel = 'Total'
}: {
  breakdown: PriceBreakdown;
  promoCode?: string | null;
  className?: string;
  totalLabel?: string;
}) {
  const lines: [string, number][] = [
    ['Tickets and snacks', breakdown.subtotalCents],
    [promoCode ? `Code ${promoCode}` : 'Discount', -breakdown.discountCents],
    ['Booking fee', breakdown.feeCents],
    ['Tax', breakdown.taxCents]
  ];
  return (
    <dl className={cn('space-y-1.5', className)}>
      {lines
        .filter(([, cents], i) => i === 0 || cents !== 0)
        .map(([label, cents]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="opacity-80">{label}</dt>
            <dd className="tabular">{formatUsd(cents)}</dd>
          </div>
        ))}
      <div className="flex items-end justify-between gap-4 pt-2">
        <dt className="font-semibold">{totalLabel}</dt>
        <dd className="heading tabular text-2xl">{formatUsd(breakdown.totalCents)}</dd>
      </div>
    </dl>
  );
}
