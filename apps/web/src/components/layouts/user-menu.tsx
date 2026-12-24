'use client';

import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu';
import { Avatar } from '@/components/ui/misc';
import { signOut } from '@/features/users/hooks/use-me';
import type { Types } from '@/types';
import { ROLE_RANK } from '@repo/shared';
import { LogOut, Settings2, Ticket, UserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function UserMenu({ user }: { user: Types.User }) {
  const router = useRouter();
  const go = (href: string) => () => router.push(href);
  return (
    <Menu>
      <MenuTrigger aria-label="Account menu" className="rounded-full ring-1 ring-white/40">
        <Avatar name={user.name} src={user.image} />
      </MenuTrigger>
      <MenuContent>
        <div className="max-w-64 px-2.5 pt-1.5 pb-2">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="text-ink-mute truncate text-sm">{user.email}</p>
        </div>
        <MenuSeparator />
        <MenuItem onClick={go('/tickets')}>
          <Ticket /> My tickets
        </MenuItem>
        <MenuItem onClick={go('/account')}>
          <UserRound /> My account
        </MenuItem>
        {ROLE_RANK[user.role] >= ROLE_RANK.admin ? (
          <MenuItem onClick={go('/admin')}>
            <Settings2 /> Manage cinema
          </MenuItem>
        ) : null}
        <MenuSeparator />
        <MenuItem
          onClick={async () => {
            await signOut();
            router.push('/');
            router.refresh();
          }}
        >
          <LogOut /> Sign out
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
