'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { Switch } from '@/components/ui/switch';
import { useDeletePromo, usePromos, useTogglePromo } from '@/features/promos/hooks/use-promos';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import { joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { fullDate } from '@repo/shared';
import { Plus } from 'lucide-react';

const usage = (promo: Types.Promo) =>
  joinWords([
    promo.maxRedemptions
      ? `used ${promo.redemptions} of ${promo.maxRedemptions} times`
      : `used ${promo.redemptions} times`,
    promo.expiresAt ? `ends ${fullDate(promo.expiresAt)}` : 'no end date'
  ]);

export function PromosView() {
  const { data: promos, error, refetch } = usePromos();
  const toggle = useTogglePromo();
  const remove = useDeletePromo();
  const add = (
    <Button onClick={() => dialogHandlers.promoEditor.openWithPayload(null)}>
      <Plus /> Add a code
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Promo codes"
        description="Customers type these before they pay."
        actions={add}
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!promos && !error ? <Skeleton className="h-64" aria-busy /> : null}
      {promos?.length === 0 ? (
        <EmptyState
          title="No codes"
          description="Add one to give a percentage off the order."
          action={add}
        />
      ) : null}
      <ul className="divide-rule border-rule divide-y border-y">
        {promos?.map((promo) => (
          <li key={promo.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
            <p className="heading tabular w-20 text-3xl">{promo.percentOff}%</p>
            <div className="min-w-56 flex-1">
              <p className="text-lg font-semibold">{promo.code}</p>
              <p className="text-ink-soft">
                {promo.label}: {usage(promo)}
              </p>
            </div>
            <label className="flex min-h-11 items-center gap-2.5">
              <Switch
                checked={promo.active}
                disabled={toggle.isPending}
                onCheckedChange={(active) => toggle.mutate({ id: promo.id, active })}
              />
              {promo.active ? 'On' : 'Off'}
            </label>
            <Button
              variant="danger"
              size="sm"
              aria-label={`Delete ${promo.code}`}
              onClick={() =>
                confirmAction({
                  title: `Delete ${promo.code}?`,
                  description: 'Customers can no longer use it. Past orders keep their discount.',
                  confirmLabel: 'Delete code',
                  onConfirm: () => remove.mutateAsync(promo.id)
                })
              }
            >
              Delete
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
}
