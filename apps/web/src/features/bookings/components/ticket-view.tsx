'use client';

import { Button, ButtonLink, buttonVariants } from '@/components/ui/button';
import { EmptyState, Skeleton, Spinner } from '@/components/ui/misc';
import { isUsable, Ticket } from '@/features/bookings/components/ticket';
import {
  useBooking,
  useCancelBooking,
  useEmailTicket
} from '@/features/bookings/hooks/use-bookings';
import { usePaidToast } from '@/features/bookings/hooks/use-paid-toast';
import { usePlatformConfig } from '@/features/platform/hooks/use-platform-config';
import { confirmAction } from '@/lib/dialog-handlers';
import { clientEnv } from '@/lib/env';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { formatUsd, isSampleEmail } from '@repo/shared';
import { Download, Mail, Popcorn, Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

const refundText = (booking: Types.Booking) => {
  const back = formatUsd(Math.round((booking.paidCents * booking.refundPercent) / 100));
  if (booking.refundPercent === 100) return `You get all ${back} back.`;
  return `You get ${booking.refundPercent}% back, which is ${back}.`;
};

const heading = (booking: Types.Booking, justPaid: string | null) => {
  if (booking.status === 'cancelled') return 'Cancelled';
  if (justPaid === 'tickets') return 'You are booked';
  if (justPaid === 'snacks') return 'Snacks added';
  return 'Your ticket';
};

function EmailStatus({ booking }: { booking: Types.Booking }) {
  const { data: config } = usePlatformConfig();
  const email = useEmailTicket();
  const result = email.data;
  return (
    <div className="space-y-3">
      <Button
        variant="outline"
        className="w-full"
        disabled={email.isPending}
        onClick={() => email.mutate(booking.id)}
      >
        {email.isPending ? <Spinner /> : <Mail />}
        {config?.emailConnected ? 'Email my ticket again' : 'See the ticket email'}
      </Button>
      <div role="status">
        {result?.delivered ? <p>Sent to {booking.customer.email}.</p> : null}
        {result && !result.delivered && result.previewUrl ? (
          <p className="text-ink-soft">
            {config?.emailConnected
              ? 'This is a sample account, so nothing was sent.'
              : 'Email is not connected yet, so nothing was sent.'}{' '}
            <a
              href={result.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="text-ink font-semibold underline underline-offset-4"
            >
              Open the email we would send
            </a>
          </p>
        ) : null}
        {result && !result.delivered && !result.previewUrl ? (
          <p className="text-red">The email did not go out. Try again in a minute.</p>
        ) : null}
      </div>
    </div>
  );
}

function TicketActions({ booking }: { booking: Types.Booking }) {
  const cancel = useCancelBooking();
  return (
    <div className="no-print space-y-3">
      <a
        href={`${clientEnv.backendURL}/api/bookings/${booking.id}/ticket.pdf`}
        download
        className={cn(buttonVariants(), 'w-full')}
      >
        <Download /> Download PDF
      </a>
      <ButtonLink href={`/tickets/${booking.id}/snacks`} variant="outline" className="w-full">
        <Popcorn /> Add snacks
      </ButtonLink>
      <Button variant="outline" className="w-full" onClick={() => window.print()}>
        <Printer /> Print
      </Button>
      <EmailStatus booking={booking} />
      {booking.checkedInAt ? null : booking.refundPercent === 0 ? (
        <p className="border-rule text-ink-soft border-t pt-4">
          It is too close to the start of the film to cancel this booking.
        </p>
      ) : (
        <div className="border-rule border-t pt-4">
          <p className="text-ink-soft">If you cancel now: {refundText(booking)}</p>
          <Button
            variant="danger"
            className="mt-3 w-full"
            onClick={() =>
              confirmAction({
                title: 'Cancel this booking?',
                description: `Your seats go back on sale. ${refundText(booking)} This cannot be undone.`,
                confirmLabel: 'Cancel booking',
                onConfirm: () => cancel.mutateAsync(booking.id)
              })
            }
          >
            Cancel booking
          </Button>
        </div>
      )}
    </div>
  );
}

export function TicketView({ id }: { id: string }) {
  const { data: booking, error } = useBooking(id);
  const justPaid = useSearchParams().get('new');
  const { data: config } = usePlatformConfig();
  const isEmailed =
    booking && config ? config.emailConnected && !isSampleEmail(booking.customer.email) : undefined;
  usePaidToast(booking, justPaid, isEmailed);

  if (error) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Ticket not found"
          description={error.message}
          action={<ButtonLink href="/tickets">See my tickets</ButtonLink>}
        />
      </div>
    );
  }
  if (!booking) {
    return (
      <div className="container-page py-12" aria-busy>
        <Skeleton className="h-130" />
      </div>
    );
  }
  if (booking.status === 'pending' || booking.status === 'expired') {
    return (
      <div className="container-page py-16">
        <EmptyState
          title={booking.pendingPaymentId ? 'Not paid yet' : 'These seats were released'}
          description={
            booking.pendingPaymentId
              ? 'Your seats are held for a few minutes. Pay to get your ticket.'
              : 'Time ran out before the payment. Nothing was charged.'
          }
          action={
            booking.pendingPaymentId ? (
              <ButtonLink href={`/pay/${booking.pendingPaymentId}`}>Finish paying</ButtonLink>
            ) : (
              <ButtonLink href={`/movies/${booking.movie.slug}`}>Choose seats again</ButtonLink>
            )
          }
        />
      </div>
    );
  }

  const usable = isUsable(booking);
  return (
    <div className="container-page py-8 md:py-10">
      <h1 className="heading title-xl no-print">{heading(booking, justPaid)}</h1>
      {justPaid === 'tickets' ? (
        <p className="text-ink-soft no-print mt-2 text-lg">
          {isEmailed
            ? `We are sending this ticket to ${booking.customer.email}. Show it at the door.`
            : 'Show this ticket at the door. You can also find it in My tickets.'}
        </p>
      ) : null}
      {booking.status === 'cancelled' ? (
        <p className="mt-4 text-lg">
          {booking.refundedCents
            ? `${formatUsd(booking.refundedCents)} goes back to the way you paid.`
            : 'There was no refund for this booking.'}{' '}
          {booking.cancelReason ? (
            <span className="text-ink-soft">{booking.cancelReason}</span>
          ) : null}
        </p>
      ) : null}
      <div
        className={cn(
          'mt-6 grid gap-x-12 gap-y-10',
          usable && 'xl:grid-cols-[minmax(0,1fr)_17rem]'
        )}
      >
        <div className={cn('max-w-5xl', justPaid && 'animate-rise')}>
          <Ticket booking={booking} />
        </div>
        {usable ? <TicketActions booking={booking} /> : null}
      </div>
      {usable ? null : (
        <a
          href={`/movies/${booking.movie.slug}`}
          className={cn(buttonVariants({ variant: 'outline' }), 'no-print mt-10')}
        >
          {booking.ended ? 'Review this film' : 'See other times'}
        </a>
      )}
    </div>
  );
}
