'use client';

import { cn } from '@/lib/utils';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ComponentProps } from 'react';

export const Tabs = BaseTabs.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof BaseTabs.List>) {
  return (
    <BaseTabs.List
      className={cn(
        'border-rule flex [scrollbar-width:none] gap-1 overflow-x-auto border-b',
        className
      )}
      {...props}
    />
  );
}

export function Tab({ className, ...props }: ComponentProps<typeof BaseTabs.Tab>) {
  return (
    <BaseTabs.Tab
      className={cn(
        'text-ink-mute hover:text-ink aria-selected:border-red aria-selected:text-ink -mb-px shrink-0 border-b-[3px] border-transparent px-3 py-2.5 font-medium transition-colors',
        className
      )}
      {...props}
    />
  );
}

export function TabPanel({ className, ...props }: ComponentProps<typeof BaseTabs.Panel>) {
  return <BaseTabs.Panel className={cn('pt-6 focus-visible:outline-none', className)} {...props} />;
}
