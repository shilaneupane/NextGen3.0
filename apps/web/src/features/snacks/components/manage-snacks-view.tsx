'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { Switch } from '@/components/ui/switch';
import { useDeleteSnack, useSaveSnack, useSnacks } from '@/features/snacks/hooks/use-snacks';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import type { Types } from '@/types';
import { formatUsd, snackSchema } from '@repo/shared';
import { Plus } from 'lucide-react';
import Image from 'next/image';

function SnackRow({ snack }: { snack: Types.Snack }) {
  const save = useSaveSnack();
  const remove = useDeleteSnack();
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
      <div className="bg-mist relative size-16 shrink-0 overflow-hidden">
        {snack.imageUrl ? (
          <Image src={snack.imageUrl} alt="" fill sizes="64px" className="object-cover" />
        ) : null}
      </div>
      <div className="min-w-48 flex-1">
        <p className="text-lg font-semibold">{snack.name}</p>
        <p className="text-ink-soft">
          {snack.category}, from {formatUsd(snack.basePriceCents)}
        </p>
      </div>
      <label className="flex min-h-11 items-center gap-2.5">
        <Switch
          checked={snack.available}
          disabled={save.isPending}
          onCheckedChange={(available) =>
            save.mutate({ id: snack.id, input: snackSchema.parse({ ...snack, available }) })
          }
        />
        {snack.available ? 'On sale' : 'Sold out'}
      </label>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          aria-label={`Edit ${snack.name}`}
          onClick={() => dialogHandlers.snackEditor.openWithPayload({ snack })}
        >
          Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          aria-label={`Delete ${snack.name}`}
          onClick={() =>
            confirmAction({
              title: `Delete ${snack.name}?`,
              description: 'It leaves the menu for good. Past orders keep its name and price.',
              confirmLabel: 'Delete snack',
              onConfirm: () => remove.mutateAsync(snack.id)
            })
          }
        >
          Delete
        </Button>
      </div>
    </li>
  );
}

export function ManageSnacksView() {
  const { data: snacks, error, refetch } = useSnacks();
  const add = (
    <Button onClick={() => dialogHandlers.snackEditor.openWithPayload({})}>
      <Plus /> Add a snack
    </Button>
  );
  return (
    <>
      <PageHeader title="Snacks" description="One menu for every cinema." actions={add} />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!snacks && !error ? <Skeleton className="h-96" aria-busy /> : null}
      {snacks?.length === 0 ? (
        <EmptyState title="The menu is empty" description="Add popcorn first." action={add} />
      ) : null}
      <ul className="divide-rule border-rule divide-y border-y">
        {snacks?.map((snack) => (
          <SnackRow key={snack.id} snack={snack} />
        ))}
      </ul>
    </>
  );
}
