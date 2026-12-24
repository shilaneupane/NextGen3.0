'use client';

import { PageTitle } from '@/components/layouts/page-title';
import { ButtonLink } from '@/components/ui/button';
import { Badge, ErrorState, Skeleton } from '@/components/ui/misc';
import { useMyBookings } from '@/features/bookings/hooks/use-bookings';
import { useSnacks } from '@/features/snacks/hooks/use-snacks';
import { splitTrending } from '@/features/snacks/lib';
import { useMe } from '@/features/users/hooks/use-me';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, dayKey, dayLabel, formatUsd, SNACK_CATEGORIES } from '@repo/shared';
import Image from 'next/image';

function OrderPrompt() {
  const { data: me } = useMe();
  const { data: bookings = [] } = useMyBookings(Boolean(me));
  const next = bookings
    .filter((b) => b.status === 'confirmed' && !b.ended && !b.checkedInAt)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
  if (next) {
    return (
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p>
          You are seeing {next.movie.title}, {dayLabel(dayKey(next.startsAt))} at{' '}
          {clockTime(next.startsAt)}.
        </p>
        <ButtonLink href={`/tickets/${next.id}/snacks`}>Add snacks to this ticket</ButtonLink>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <p>Choose your seats first, then add snacks before you pay.</p>
      <ButtonLink href="/movies">Choose a film</ButtonLink>
    </div>
  );
}

function SnackCard({ snack }: { snack: Types.Snack }) {
  return (
    <li className="group card flex flex-col">
      <div
        className={cn(
          'bg-mist relative aspect-[16/9] overflow-hidden',
          !snack.available && 'opacity-50'
        )}
      >
        {snack.imageUrl ? (
          <Image
            src={snack.imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 420px, (min-width: 640px) 46vw, 100vw"
            className="ease-out-expo object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="flex flex-wrap items-center gap-x-3 text-lg font-semibold">
          {snack.name}
          {snack.available ? null : <Badge tone="warn">Sold out today</Badge>}
        </h3>
        <p className="text-ink-soft mt-1 mb-4">{snack.description}</p>
        {snack.flavours.length > 1 ? (
          <p className="text-ink-soft mb-4 text-sm">Flavours: {snack.flavours.join(', ')}</p>
        ) : null}
        <dl className="divide-rule border-rule mt-auto divide-y border-t">
          {snack.sizes.map((size) => (
            <div key={size.label} className="flex justify-between gap-4 py-2 last:pb-0">
              <dt>{size.label}</dt>
              <dd className="tabular font-semibold">
                {formatUsd(snack.basePriceCents + size.deltaCents)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </li>
  );
}

export function SnacksView() {
  const { data: snacks, error, refetch } = useSnacks();
  const menu = SNACK_CATEGORIES.flatMap(
    (category) => snacks?.filter((snack) => snack.category === category) ?? []
  );
  return (
    <>
      <PageTitle title="Food and drinks" />
      <div className="container-page mt-5">
        <div className="panel px-5 py-4">
          <OrderPrompt />
        </div>
      </div>
      <div className="container-page mt-7">
        {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
        {!snacks && !error ? <Skeleton className="h-96" aria-busy /> : null}
        <div className="space-y-12">
          {splitTrending(menu).map(({ title, items }) => (
            <section key={title} aria-label={title}>
              <h2 className="heading title-lg mb-5">{title}</h2>
              <ul className="stagger grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {items.map((snack) => (
                  <SnackCard key={snack.id} snack={snack} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
