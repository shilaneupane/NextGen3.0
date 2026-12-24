'use client';

import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Lets every new page come in softly. */
export function PageTransition({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div key={usePathname()} className={cn('animate-page', className)}>
      {children}
    </div>
  );
}
