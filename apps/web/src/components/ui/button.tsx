import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import type { ComponentProps } from 'react';

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-center font-semibold transition-[background-color,color,border-color,transform] duration-150 select-none active:scale-[0.985] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-red text-white hover:bg-red-deep',
        ink: 'bg-ink text-white hover:bg-[#2a333e]',
        outline: 'border border-ink/25 bg-card text-ink hover:border-ink',
        ghost: 'text-ink hover:bg-ink/6',
        danger: 'border border-red/40 bg-card text-red hover:border-red hover:bg-red-soft',
        light: 'bg-white text-ink hover:bg-gold',
        night: 'border border-white/30 text-white hover:border-white hover:bg-white/8'
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 px-4.5 text-sm',
        lg: 'h-13 px-6 text-base',
        icon: 'size-11',
        'icon-sm': 'size-9'
      }
    },
    defaultVariants: { variant: 'primary', size: 'md' }
  }
);

type Variants = VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  size,
  type = 'button',
  ...props
}: ComponentProps<'button'> & Variants) {
  return (
    <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
}

export function ButtonLink({
  className,
  variant,
  size,
  ...props
}: ComponentProps<typeof Link> & Variants) {
  return <Link className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
