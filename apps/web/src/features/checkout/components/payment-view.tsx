'use client';

import { Logo } from '@/components/brand/logo';
import { Button, ButtonLink } from '@/components/ui/button';
import { Skeleton, Spinner } from '@/components/ui/misc';
import { PriceLines } from '@/features/bookings/components/price-lines';
import { useReleaseHold } from '@/features/bookings/hooks/use-bookings';
import { clearOrderDraft, orderPath } from '@/features/bookings/hooks/use-order-draft';
import {
  useConfirmPayment,
  usePayDemo,
  usePayment,
  useStartPayment
} from '@/features/checkout/hooks/use-payment';
import { useCountdown } from '@/hooks/use-countdown';
import { cn, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, formatUsd, longDay } from '@repo/shared';
import { useQuery } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

const CONFIRM_EVERY_MS = 2_500;

const backTo = (payment: Types.Payment) =>
  payment.kind === 'tickets'
    ? orderPath(payment.showtimeId, payment.seats, payment.snacks.length ? 'snacks' : 'seats')
    : `/tickets/${payment.bookingId}/snacks`;

function DemoCard() {
  return (
    <div className="bg-night-2 flex aspect-[1.586/1] w-full max-w-90 flex-col justify-between rounded-[12px] p-5 text-white sm:aspect-[1.9/1]">
      <div className="flex items-start justify-between">
        <span className="font-semibold">Demo card</span>
        <span aria-hidden className="bg-gold h-8 w-11 rounded-[5px]" />
      </div>
      <div>
        <p className="tabular text-[clamp(1.125rem,5vw,1.4rem)] font-medium tracking-wide">
          4242 4242 4242 4242
        </p>
        <p className="tabular mt-2 flex gap-8 text-white/80">
          <span>12/34</span>
          <span>CVC 123</span>
        </p>
      </div>
    </div>
  );
}

function HoldTimer({ holdExpiresAt }: { holdExpiresAt: string }) {
  const left = useCountdown(holdExpiresAt);
  if (left === null) return null;
  const minutes = Math.floor(left / 60);
  const seconds = String(left % 60).padStart(2, '0');
  return (
    <p className={cn('flex items-baseline gap-3', left < 60 && 'text-red')}>
      <span className="heading tabular text-2xl" role="timer">
        {minutes}:{seconds}
      </span>
      {left ? 'We are holding your seats' : 'Your seats have been released'}
    </p>
  );
}

function PayActions({ payment }: { payment: Types.Payment }) {
  const router = useRouter();
  const start = useStartPayment();
  const payDemo = usePayDemo();
  const release = useReleaseHold();
  const left = useCountdown(payment.kind === 'tickets' ? payment.holdExpiresAt : null);
  const total = formatUsd(payment.totalCents);
  const busy = start.isPending || start.isSuccess || payDemo.isPending;

  if (payment.status !== 'pending' || left === 0) {
    return (
      <div className="space-y-5">
        <p role="alert" className="text-lg">
          {payment.status === 'refunded'
            ? 'This payment was refunded.'
            : 'Time ran out before you paid, so nothing was charged. Your seats may still be free.'}
        </p>
        <ButtonLink href={backTo(payment)} size="lg">
          Try again
        </ButtonLink>
      </div>
    );
  }

  const startStripe = () =>
    start.mutate(payment.id, {
      onSuccess: ({ url }) => {
        if (url) window.location.assign(url);
      }
    });

  const changeOrder = () => {
    if (payment.kind === 'snacks') {
      router.push(backTo(payment));
      return;
    }
    release.mutate(payment.bookingId, { onSuccess: () => router.push(backTo(payment)) });
  };

  return (
    <div className="space-y-6">
      {payment.provider === 'demo' ? (
        <>
          <p className="text-ink-soft max-w-[46ch] text-lg">
            This is a practice payment. The card below is not real, and no money moves.
          </p>
          <DemoCard />
          {payDemo.error ? (
            <p
              role="alert"
              className="bg-red-soft text-red-deep max-w-90 rounded-md px-4 py-3 font-medium"
            >
              {payDemo.error.message}
            </p>
          ) : null}
          <div className="flex max-w-90 flex-col gap-2.5">
            <Button
              size="lg"
              disabled={busy}
              onClick={() => payDemo.mutate({ id: payment.id, outcome: 'approve' })}
            >
              {payDemo.isPending ? <Spinner /> : null}
              Pay {total}
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => payDemo.mutate({ id: payment.id, outcome: 'decline' })}
            >
              Show a declined card
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-ink-soft max-w-[46ch] text-lg">
            You pay on Stripe&rsquo;s secure page, then come straight back here for your ticket.
          </p>
          <Button size="lg" disabled={busy} onClick={startStripe}>
            {busy ? <Spinner /> : <Lock />}
            Pay {total} with Stripe
          </Button>
        </>
      )}
      <Button
        variant="ghost"
        className="-ml-4.5"
        disabled={busy || release.isPending}
        onClick={changeOrder}
      >
        Change my order
      </Button>
    </div>
  );
}

function PaymentPanel({ payment, returned }: { payment: Types.Payment; returned: boolean }) {
  const router = useRouter();
  const confirm = useConfirmPayment();
  const paid = payment.status === 'paid';
  // An order that was replaced in another tab can still have been paid, so Stripe is asked about it once.
  const waiting =
    returned &&
    (payment.status === 'pending' || (payment.status === 'failed' && !confirm.isSuccess));

  useQuery({
    queryKey: ['confirm-payment', payment.id],
    queryFn: () => confirm.mutateAsync(payment.id),
    enabled: waiting,
    refetchInterval: CONFIRM_EVERY_MS,
    staleTime: 0
  });

  useEffect(() => {
    if (!paid) return;
    clearOrderDraft(payment.showtimeId);
    router.replace(`/tickets/${payment.bookingId}?new=${payment.kind}`);
  }, [paid, payment.bookingId, payment.kind, payment.showtimeId, router]);

  if (paid || waiting) {
    return (
      <div role="status" className="flex items-center gap-4 text-xl">
        <Spinner className="size-6" />
        {paid ? 'Paid. Getting your ticket.' : 'Checking your payment with Stripe.'}
      </div>
    );
  }
  return (
    <>
      {payment.kind === 'tickets' && payment.holdExpiresAt && payment.status === 'pending' ? (
        <div className="mb-5">
          <HoldTimer holdExpiresAt={payment.holdExpiresAt} />
        </div>
      ) : null}
      <PayActions payment={payment} />
    </>
  );
}

function PaymentSummary({ payment }: { payment: Types.Payment }) {
  return (
    <aside aria-label="What you are paying for" className="panel h-fit p-6 md:p-8">
      <h2 className="heading title-md">{payment.movieTitle}</h2>
      <p className="mt-3 font-semibold">
        {longDay(payment.startsAt)}, {clockTime(payment.startsAt)}
      </p>
      <p className="text-ink-soft">{payment.cinemaName}</p>
      {payment.kind === 'tickets' ? <p className="mt-4">Seats {payment.seats.join(', ')}</p> : null}
      {payment.snacks.length ? (
        <ul className="mt-4 space-y-1.5">
          {payment.snacks.map((line) => (
            <li key={`${line.name}-${line.size}-${line.flavour}`}>
              {line.qty} × {line.name}
              <span className="text-ink-soft"> {joinWords([line.size, line.flavour])}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <PriceLines
        breakdown={payment}
        promoCode={payment.promoCode}
        className="border-ink/15 mt-6 border-t pt-5"
      />
    </aside>
  );
}

export function PaymentView({ paymentId }: { paymentId: string }) {
  const { data: payment, error } = usePayment(paymentId);
  const returned = useSearchParams().get('returned') === '1';
  return (
    <>
      <header className="in-the-dark bg-night text-white">
        <div className="container-page flex h-16 items-center">
          <Logo />
        </div>
      </header>
      <main id="main" className="container-page py-10 md:py-16">
        {error ? (
          <>
            <h1 className="heading title-lg">Payment not found</h1>
            <p className="text-ink-soft mt-4 text-lg">{error.message}</p>
            <ButtonLink href="/tickets" className="mt-8">
              See my tickets
            </ButtonLink>
          </>
        ) : payment ? (
          <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_26rem]">
            <div>
              <h1 className="heading title-xl mb-5">Payment</h1>
              <PaymentPanel payment={payment} returned={returned} />
            </div>
            <PaymentSummary payment={payment} />
          </div>
        ) : (
          <Skeleton className="h-120" aria-busy />
        )}
      </main>
    </>
  );
}
