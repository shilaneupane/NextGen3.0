'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Avatar, Badge, ErrorState, Pager, Skeleton } from '@/components/ui/misc';
import { useMe } from '@/features/users/hooks/use-me';
import { useSuspendUser, useUsers } from '@/features/users/hooks/use-users';
import { useDebounce } from '@/hooks/use-debounce';
import { ROLE_LABELS } from '@/lib/constants';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import { pluralize } from '@/lib/utils';
import type { Types } from '@/types';
import { fullDate, USER_ROLES } from '@repo/shared';
import { Plus } from 'lucide-react';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

function PersonRow({ user, isMe }: { user: Types.ManagedUser; isMe: boolean }) {
  const suspend = useSuspendUser();
  const toggle = () => suspend.mutateAsync({ id: user.id, banned: !user.banned });
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
      <Avatar name={user.name} src={user.image} />
      <div className="min-w-56 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {user.name}
          {user.role === 'user' ? null : <Badge tone="paid">{ROLE_LABELS[user.role]}</Badge>}
          {user.banned ? <Badge tone="bad">Suspended</Badge> : null}
        </p>
        <p className="text-ink-soft">{user.email}</p>
      </div>
      <p className="text-ink-soft min-w-44">
        {user.cinemaName ?? pluralize(user.bookingCount, 'booking')}
        <span className="block text-sm">Joined {fullDate(user.createdAt)}</span>
      </p>
      {isMe ? (
        <p className="text-ink-mute">This is you</p>
      ) : (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            aria-label={`Change access for ${user.name}`}
            onClick={() => dialogHandlers.accessEditor.openWithPayload(user)}
          >
            Access
          </Button>
          <Button
            variant={user.banned ? 'outline' : 'danger'}
            size="sm"
            disabled={suspend.isPending}
            onClick={() => {
              if (user.banned) {
                void toggle();
                return;
              }
              confirmAction({
                title: `Suspend ${user.name}?`,
                description:
                  'They are signed out everywhere and cannot sign in until you let them back.',
                confirmLabel: 'Suspend',
                onConfirm: toggle
              });
            }}
          >
            {user.banned ? 'Let back in' : 'Suspend'}
          </Button>
        </div>
      )}
    </li>
  );
}

export function PeopleView() {
  const { data: me } = useMe();
  const [filters, setFilters] = useQueryStates({
    q: parseAsString.withDefault(''),
    role: parseAsStringLiteral(USER_ROLES),
    page: parseAsInteger.withDefault(1)
  });
  const q = useDebounce(filters.q.trim());
  const { data, error, refetch } = useUsers({
    q: q || undefined,
    role: filters.role ?? undefined,
    page: filters.page
  });
  return (
    <>
      <PageHeader
        title="People"
        actions={
          <>
            <Input
              type="search"
              aria-label="Search people"
              placeholder="Name or email"
              value={filters.q}
              onChange={(e) => void setFilters({ q: e.target.value || null, page: null })}
              className="w-60"
            />
            <NativeSelect
              aria-label="Role"
              value={filters.role ?? ''}
              className="w-auto"
              onChange={(e) =>
                void setFilters({
                  role: USER_ROLES.find((role) => role === e.target.value) ?? null,
                  page: null
                })
              }
            >
              <option value="">Everyone</option>
              {USER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </NativeSelect>
            <Button onClick={() => dialogHandlers.adminEditor.openWithPayload(null)}>
              <Plus /> Add an admin
            </Button>
          </>
        }
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!data && !error ? <Skeleton className="h-96" aria-busy /> : null}
      {data?.users.length === 0 ? <p className="panel p-6">Nobody matches.</p> : null}
      {data?.users.length ? (
        <>
          <ul className="divide-rule border-rule divide-y border-y">
            {data.users.map((user) => (
              <PersonRow key={user.id} user={user} isMe={user.id === me?.id} />
            ))}
          </ul>
          <Pager
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPage={(page) => void setFilters({ page })}
          />
        </>
      ) : null}
    </>
  );
}
