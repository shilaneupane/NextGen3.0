'use client';

import { useBookingDays } from '@/hooks/use-booking-days';
import { cn } from '@/lib/utils';
import { dayAndMonth, dayLabel, nepalInstant } from '@repo/shared';

export function DayStrip({
  value,
  onChange,
  className
}: {
  value: string;
  onChange: (day: string) => void;
  className?: string;
}) {
  const days = useBookingDays();
  return (
    <div
      role="group"
      aria-label="Day"
      className={cn(
        'no-scrollbar -mx-5 flex min-h-17 gap-1.5 overflow-x-auto px-5 py-1 md:mx-0 md:px-0',
        className
      )}
    >
      {days.map((day) => (
        <button
          key={day}
          type="button"
          aria-pressed={day === value}
          onClick={() => onChange(day)}
          className={cn(
            'min-w-22 shrink-0 rounded-md border px-3 py-2 text-center leading-tight transition-colors',
            day === value ? 'border-ink bg-ink text-white' : 'border-rule bg-card hover:border-ink'
          )}
        >
          <span className="block font-semibold">{dayLabel(day)}</span>
          <span className={cn('block text-sm', day === value ? 'text-white/80' : 'text-ink-soft')}>
            {dayAndMonth(nepalInstant(day, '12:00'))}
          </span>
        </button>
      ))}
    </div>
  );
}
