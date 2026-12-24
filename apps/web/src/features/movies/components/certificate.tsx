import { cn } from '@/lib/utils';

export function Certificate({ value, className }: { value: string; className?: string }) {
  if (!value) return null;
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-sm border border-current px-1.5 text-xs leading-none font-semibold whitespace-nowrap',
        className
      )}
    >
      <span className="sr-only">Certificate </span>
      {value}
    </span>
  );
}
