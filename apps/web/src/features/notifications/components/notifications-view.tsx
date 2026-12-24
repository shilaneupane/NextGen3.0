'use client';

import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import {
  useMarkNotificationsRead,
  useNotifications
} from '@/features/notifications/hooks/use-notifications';
import { cn, timeAgo } from '@/lib/utils';
import type { Types } from '@/types';
import Link from 'next/link';

function Message({ item }: { item: Types.NotificationList['notifications'][number] }) {
  const content = (
    <>
      <span
        aria-hidden
        className={cn(
          'mt-2 size-2.5 shrink-0 rounded-full',
          item.readAt ? 'bg-transparent' : 'bg-red'
        )}
      />
      <span className="flex-1">
        <span className="block text-lg font-semibold underline-offset-4 group-hover:underline">
          {item.title}
          {item.readAt ? null : <span className="sr-only"> (new)</span>}
        </span>
        <span className="text-ink-soft block">{item.body}</span>
      </span>
      <span className="text-ink-mute shrink-0">{timeAgo(item.createdAt)}</span>
    </>
  );
  const row = 'flex gap-4 py-5';
  return item.href ? (
    <Link href={item.href} className={`group ${row}`}>
      {content}
    </Link>
  ) : (
    <div className={row}>{content}</div>
  );
}

export function NotificationsView() {
  const { data, error, refetch } = useNotifications();
  const markRead = useMarkNotificationsRead();
  return (
    <div className="container-page max-w-4xl py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="heading title-xl">Messages</h1>
        {data?.unread ? (
          <Button variant="outline" disabled={markRead.isPending} onClick={() => markRead.mutate()}>
            Mark all as read
          </Button>
        ) : null}
      </div>
      <div className="mt-8">
        {error ? (
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        ) : !data ? (
          <Skeleton className="h-64" aria-busy />
        ) : data.notifications.length ? (
          <ul className="divide-rule border-rule divide-y border-y">
            {data.notifications.map((item) => (
              <li key={item.id}>
                <Message item={item} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="Nothing yet"
            description="We write here about your bookings, snacks and refunds."
          />
        )}
      </div>
    </div>
  );
}
