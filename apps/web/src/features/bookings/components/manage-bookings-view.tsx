'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Input, NativeSelect } from '@/components/ui/input';
import { Badge, ErrorState, Pager, Skeleton } from '@/components/ui/misc';
import { useManagedBookings, useRefundBooking } from '@/features/bookings/hooks/use-bookings';
import { useDebounce } from '@/hooks/use-debounce';
import { confirmAction } from '@/lib/dialog-handlers';
import type { Types } from '@/types';
import { clockTime, formatUsd, fullDate } from '@repo/shared';
import { parseAsInteger, parseAsString, parseAsStringLiteral, useQueryStates } from 'nuqs';

function StatusBadge({ booking }: { booking: Types.Booking }) {
  if (booking.status === 'cancelled') return <Badge tone="bad">Cancelled</Badge>;
  if (booking.checkedInAt) return <Badge tone="good">Came in</Badge>;
  return booking.ended ? <Badge>Did not come</Badge> : <Badge tone="paid">Paid</Badge>;
}

function BookingRow({ booking }: { booking: Types.Booking }) {
  const refund = useRefundBooking();
  const refundable = booking.status === 'confirmed' && !booking.checkedInAt;
  return (
    <tr className="border-rule border-t align-top">
      <td className="py-4 pr-5">
        <span className="tabular font-semibold whitespace-nowrap">{booking.code}</span>
        <span className="mt-1 block">
          <StatusBadge booking={booking} />
        </span>
      </td>
      <td className="py-4 pr-5">
        <span className="block font-medium">{booking.customer.name}</span>
        <span className="text-ink-soft block">{booking.customer.email}</span>
      </td>
      <td className="py-4 pr-5">
        <span className="block font-medium">{booking.movie.title}</span>
        <span className="text-ink-soft block">
          {fullDate(booking.startsAt)}, {clockTime(booking.startsAt)}, {booking.screenName}
        </span>
      </td>
      <td className="py-4 pr-5">
        {booking.seats.map((s) => s.seat).join(', ')}
        {booking.snacks.length ? (
          <span className="text-ink-soft block">
            {booking.snacks.map((s) => `${s.qty} × ${s.name}`).join(', ')}
          </span>
        ) : null}
      </td>
      <td className="tabular py-4 pr-5 text-right">
        {formatUsd(booking.paidCents)}
        {booking.refundedCents ? (
          <span className="text-ink-soft block">{formatUsd(booking.refundedCents)} back</span>
        ) : null}
      </td>
      <td className="py-4 text-right">
        {refundable ? (
          <Button
            variant="danger"
            size="sm"
            aria-label={`Refund ${booking.code}`}
            onClick={() =>
              confirmAction({
                title: `Refund ${booking.code}?`,
                description: `${booking.customer.name} gets ${formatUsd(booking.paidCents)} back, the seats go on sale again and the ticket stops working. This cannot be undone.`,
                confirmLabel: 'Refund in full',
                onConfirm: () => refund.mutateAsync(booking.id)
              })
            }
          >
            Refund
          </Button>
        ) : null}
      </td>
    </tr>
  );
}

export function ManageBookingsView() {
  const [filters, setFilters] = useQueryStates({
    q: parseAsString.withDefault(''),
    status: parseAsStringLiteral(['confirmed', 'cancelled'] as const),
    page: parseAsInteger.withDefault(1)
  });
  const q = useDebounce(filters.q.trim());
  const { data, error, refetch } = useManagedBookings({
    q: q || undefined,
    status: filters.status ?? undefined,
    page: filters.page
  });
  return (
    <>
      <PageHeader
        title="Bookings"
        actions={
          <>
            <Input
              type="search"
              aria-label="Search bookings"
              placeholder="Code, name, email or film"
              value={filters.q}
              onChange={(e) => void setFilters({ q: e.target.value || null, page: null })}
              className="w-72 max-w-full"
            />
            <NativeSelect
              aria-label="Status"
              value={filters.status ?? ''}
              className="w-auto"
              onChange={(e) => {
                const { value } = e.target;
                void setFilters({
                  status: value === 'confirmed' || value === 'cancelled' ? value : null,
                  page: null
                });
              }}
            >
              <option value="">All bookings</option>
              <option value="confirmed">Paid</option>
              <option value="cancelled">Cancelled</option>
            </NativeSelect>
          </>
        }
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!data && !error ? <Skeleton className="h-96" aria-busy /> : null}
      {data ? (
        data.bookings.length ? (
          <>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-220 text-left">
                <thead className="text-ink-soft text-sm">
                  <tr>
                    <th className="pb-2 font-medium">Booking</th>
                    <th className="pb-2 font-medium">Customer</th>
                    <th className="pb-2 font-medium">Film</th>
                    <th className="pb-2 font-medium">Seats and snacks</th>
                    <th className="pr-5 pb-2 text-right font-medium">Paid</th>
                    <th className="pb-2">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.bookings.map((booking) => (
                    <BookingRow key={booking.id} booking={booking} />
                  ))}
                </tbody>
              </table>
            </div>
            <Pager
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPage={(page) => void setFilters({ page })}
            />
          </>
        ) : (
          <p className="panel p-6">No bookings match.</p>
        )
      ) : null}
    </>
  );
}
