import { cn } from '@/lib/utils';
import type { ComponentProps } from 'react';

export const fieldClasses =
  'w-full rounded-md border border-ink/15 bg-card px-3 text-[1rem] md:text-base text-ink placeholder:text-ink-mute transition-colors hover:border-ink/30 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/15 disabled:opacity-60 aria-invalid:border-red aria-invalid:ring-red/20';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(fieldClasses, 'h-11', className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea className={cn(fieldClasses, 'min-h-24 py-2 leading-relaxed', className)} {...props} />
  );
}

export function NativeSelect({ className, children, ...props }: ComponentProps<'select'>) {
  return (
    <select
      className={cn(
        fieldClasses,
        'select-chevron h-11 cursor-pointer appearance-none pr-8',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({ className, ...props }: ComponentProps<'label'>) {
  return <label className={cn('text-ink text-sm font-medium', className)} {...props} />;
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? (
        <p role="alert" className="text-red text-sm">
          {error}
        </p>
      ) : hint ? (
        <p className="text-ink-mute text-sm">{hint}</p>
      ) : null}
    </div>
  );
}

export function Checkbox({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <input
      type="checkbox"
      className={cn('border-ink/30 accent-ink size-4 cursor-pointer rounded-sm', className)}
      {...props}
    />
  );
}
