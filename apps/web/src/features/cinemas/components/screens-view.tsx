'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/misc';
import { CinemaPicker } from '@/features/cinemas/components/cinema-picker';
import { useDeleteScreen } from '@/features/cinemas/hooks/use-cinemas';
import { useManagedCinema } from '@/features/cinemas/hooks/use-managed-cinema';
import { FORMAT_LABELS, TIER_BACKGROUNDS } from '@/lib/constants';
import { confirmAction, dialogHandlers } from '@/lib/dialog-handlers';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { rowLetter, seatLabel, sellableSeats, tierForRow } from '@repo/shared';
import { Plus } from 'lucide-react';

function MiniHall({ screen }: { screen: Types.Screen }) {
  return (
    <div aria-hidden className="bg-night p-4">
      <div className="mx-auto mb-3 h-1.5 w-3/4 bg-white" />
      <div className="space-y-1">
        {Array.from({ length: screen.rows }, (_, row) => (
          <div key={rowLetter(row)} className="flex gap-1">
            {Array.from({ length: screen.cols }, (_unused, col) => (
              <span
                key={col}
                className={cn(
                  'aspect-square flex-1 rounded-t-[32%]',
                  screen.blockedSeats.includes(seatLabel(row, col))
                    ? 'border-night-rule border'
                    : TIER_BACKGROUNDS[tierForRow(row, screen)]
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScreensView() {
  const { cinemas, cinema, choose, error, isPending } = useManagedCinema();
  const remove = useDeleteScreen();
  const add = cinema ? (
    <Button onClick={() => dialogHandlers.screenEditor.openWithPayload({ cinemaId: cinema.id })}>
      <Plus /> Add a screen
    </Button>
  ) : null;
  return (
    <>
      <PageHeader
        title="Screens and seats"
        description="Set the seat classes and close seats that are broken or not there."
        actions={
          <>
            <CinemaPicker cinemas={cinemas} value={cinema?.slug ?? ''} onChange={choose} />
            {add}
          </>
        }
      />
      {error ? <ErrorState message={error.message} /> : null}
      {isPending ? <Skeleton className="h-96" aria-busy /> : null}
      {cinema && !cinema.screens.length ? (
        <EmptyState
          title="No screens yet"
          description={`Add the first screen at ${cinema.name}.`}
          action={add}
        />
      ) : null}
      <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
        {cinema?.screens.map((screen) => (
          <li key={screen.id}>
            <MiniHall screen={screen} />
            <div className="mt-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-semibold">{screen.name}</p>
                <p className="text-ink-soft">
                  {FORMAT_LABELS[screen.format]}, {sellableSeats(screen)} seats
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={`Edit ${screen.name}`}
                  onClick={() =>
                    dialogHandlers.screenEditor.openWithPayload({ cinemaId: cinema.id, screen })
                  }
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  aria-label={`Delete ${screen.name}`}
                  onClick={() =>
                    confirmAction({
                      title: `Delete ${screen.name}?`,
                      description: 'A screen that has had showtimes cannot be deleted.',
                      confirmLabel: 'Delete screen',
                      onConfirm: () => remove.mutateAsync(screen.id)
                    })
                  }
                >
                  Delete
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
