import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Logo({ className, href = '/' }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      aria-label="NextGen Cinema, home"
      className={cn(
        'inline-flex shrink-0 items-center text-[1.375rem] leading-none font-bold tracking-tight',
        className
      )}
    >
      NextGen
      <span className="bg-red ml-1.5 rounded-sm px-1.5 pt-0.5 pb-1 text-white">Cinema</span>
    </Link>
  );
}
