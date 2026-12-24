'use client';

import { ButtonLink } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/misc';
import { useMe } from '@/features/users/hooks/use-me';
import { ROLE_RANK, type UserRole } from '@repo/shared';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

export function RequireRole({ role = 'user', children }: { role?: UserRole; children: ReactNode }) {
  const { data: user, isPending } = useMe();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isPending && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isPending, user, router, pathname]);

  if (isPending || !user) {
    return (
      <div className="container-page space-y-4 py-14" aria-busy>
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-5 w-96 max-w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (ROLE_RANK[user.role] < ROLE_RANK[role]) {
    return (
      <div className="container-page py-20">
        <h1 className="heading title-lg">Staff only</h1>
        <p className="text-ink-soft mt-4 max-w-prose">
          You are signed in as {user.name}, and this page needs{' '}
          {role === 'superadmin' ? 'the super admin account' : 'a cinema admin account'}.
        </p>
        <ButtonLink href="/" className="mt-6">
          See what is on
        </ButtonLink>
      </div>
    );
  }

  return <>{children}</>;
}
