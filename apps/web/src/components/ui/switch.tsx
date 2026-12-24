'use client';

import { cn } from '@/lib/utils';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';

export function Switch({ className, ...props }: ComponentProps<typeof BaseSwitch.Root>) {
  return (
    <BaseSwitch.Root
      className={cn(
        'bg-ink/20 data-[checked]:bg-good relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full transition-colors',
        className
      )}
      {...props}
    >
      <BaseSwitch.Thumb className="ml-0.5 size-5 rounded-full bg-white shadow transition-transform data-[checked]:translate-x-4" />
    </BaseSwitch.Root>
  );
}
