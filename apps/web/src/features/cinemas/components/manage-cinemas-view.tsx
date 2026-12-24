'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button, ButtonLink } from '@/components/ui/button';
import { Badge, ErrorState, Skeleton } from '@/components/ui/misc';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { dialogHandlers } from '@/lib/dialog-handlers';
import { pluralize } from '@/lib/utils';
import { Plus } from 'lucide-react';

export function ManageCinemasView() {
  const { data: cinemas, error, refetch } = useCinemas('manage');
  return (
    <>
      <PageHeader
        title="Cinemas"
        actions={
          <Button onClick={() => dialogHandlers.cinemaEditor.openWithPayload({})}>
            <Plus /> Add a cinema
          </Button>
        }
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!cinemas && !error ? <Skeleton className="h-64" aria-busy /> : null}
      <ul className="divide-rule border-rule divide-y border-y">
        {cinemas?.map((cinema) => (
          <li key={cinema.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
            <div className="min-w-60 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-lg font-semibold">
                {cinema.name}
                {cinema.active ? (
                  <Badge tone="good">Open</Badge>
                ) : (
                  <Badge tone="warn">Hidden</Badge>
                )}
              </p>
              <p className="text-ink-soft">
                {cinema.address}. {pluralize(cinema.screens.length, 'screen')}
              </p>
            </div>
            <div className="flex gap-2">
              <ButtonLink href={`/admin/screens?cinema=${cinema.slug}`} variant="ghost" size="sm">
                Screens
              </ButtonLink>
              <Button
                variant="outline"
                size="sm"
                aria-label={`Edit ${cinema.name}`}
                onClick={() => dialogHandlers.cinemaEditor.openWithPayload({ cinema })}
              >
                Edit
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
