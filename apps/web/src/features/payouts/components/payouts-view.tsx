'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge, ErrorState, Skeleton, Spinner } from '@/components/ui/misc';
import { CinemaPicker } from '@/features/cinemas/components/cinema-picker';
import { useManagedCinema } from '@/features/cinemas/hooks/use-managed-cinema';
import { useConnectStripe, usePayouts } from '@/features/payouts/hooks/use-payouts';
import type { Types } from '@/types';
import { formatUsd, fullDate } from '@repo/shared';
import { ExternalLink } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

const STRIPE_DASHBOARD = 'https://dashboard.stripe.com';

const plainWords = (value: string) => value.replace(/[._]+/g, ' ');

/** Stripe names every single field. Staff only need to know what to have ready. */
const toPrepare = (requirements: string[]) => [
  ...new Set(
    requirements.map((name) => {
      if (name.includes('attestations')) return 'Agreement to Stripe’s terms';
      if (name.includes('external_account')) return 'Bank account for the payouts';
      if (/representative|individual|owner|person|director/.test(name)) {
        return 'Name, date of birth and contact details of the person in charge';
      }
      return 'Business details, such as the type of business, website and phone number';
    })
  )
];

function AccountStatus({ payouts, cinema }: { payouts: Types.Payouts; cinema: Types.Cinema }) {
  const connect = useConnectStripe();
  const linkExpired = useSearchParams().get('expired') === '1';

  if (payouts.state === 'off') {
    return (
      <p className="panel p-6">
        Stripe is not set up on this site, so customers pay with the demo card.
      </p>
    );
  }
  if (payouts.state === 'active') {
    return (
      <div className="card flex flex-wrap items-center gap-x-6 gap-y-4 p-6">
        <div className="mr-auto">
          <p className="flex items-center gap-3 text-lg font-semibold">
            {cinema.name} can take card payments <Badge tone="good">Active</Badge>
          </p>
          <p className="text-ink-soft mt-1">
            Ticket and snack money goes to this cinema. NextGen keeps the booking fee.
          </p>
        </div>
        <a
          href={STRIPE_DASHBOARD}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: 'outline' })}
        >
          Open Stripe <ExternalLink />
        </a>
      </div>
    );
  }
  const started = payouts.state === 'incomplete';
  return (
    <div className="bg-warn-soft rounded-lg p-6">
      <p className="text-lg font-semibold">
        {started ? 'Stripe still needs some details' : `Connect ${cinema.name} to Stripe`}
      </p>
      <p className="text-ink-soft mt-1 max-w-2xl">
        {linkExpired
          ? 'That Stripe link ran out. Open a new one to carry on where you stopped.'
          : 'Customers cannot book here until Stripe has approved card payments for this cinema.'}
      </p>
      {payouts.requirements.length ? (
        <ul className="mt-4 list-disc space-y-1 pl-5">
          {toPrepare(payouts.requirements).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      <Button
        className="mt-5"
        disabled={connect.isPending || connect.isSuccess}
        onClick={() => connect.mutate(cinema.id)}
      >
        {connect.isPending || connect.isSuccess ? <Spinner /> : null}
        {started ? 'Continue on Stripe' : 'Connect Stripe'}
      </Button>
    </div>
  );
}

function PaymentState({ payment }: { payment: Types.Payouts['payments'][number] }) {
  if (payment.disputeStatus) {
    return <Badge tone="bad">Dispute: {plainWords(payment.disputeStatus)}</Badge>;
  }
  if (payment.refundedCents) {
    return <Badge tone="warn">{formatUsd(payment.refundedCents)} refunded</Badge>;
  }
  return <Badge tone="good">Paid</Badge>;
}

function PaymentTable({ payments }: { payments: Types.Payouts['payments'] }) {
  return (
    <section className="min-w-0">
      <h2 className="text-lg font-semibold">Latest card payments</h2>
      {payments.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-140 text-left">
            <thead className="text-ink-mute text-sm">
              <tr>
                <th className="pb-2 font-medium">Booking</th>
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 text-right font-medium">Booking fee</th>
                <th className="pb-2 text-right font-medium">Customer paid</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-rule border-t">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    {payment.bookingCode}
                    {payment.kind === 'snacks' ? ', snacks' : ''}
                  </th>
                  <td className="text-ink-soft py-3 pr-4 whitespace-nowrap">
                    {payment.paidAt ? fullDate(payment.paidAt) : ''}
                  </td>
                  <td className="py-3 pr-4">
                    <PaymentState payment={payment} />
                  </td>
                  <td className="text-ink-soft tabular py-3 pr-4 text-right">
                    {formatUsd(payment.feeCents)}
                  </td>
                  <td className="tabular py-3 text-right font-semibold">
                    {formatUsd(payment.totalCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-ink-soft mt-3">No card payments yet.</p>
      )}
    </section>
  );
}

function BankPayouts({ payouts }: { payouts: Types.Payouts }) {
  return (
    <section className="min-w-0">
      <h2 className="text-lg font-semibold">Bank payouts</h2>
      <dl className="border-rule mt-3 border-t">
        <div className="flex justify-between gap-4 py-3">
          <dt>Ready to pay out</dt>
          <dd className="tabular font-semibold">{formatUsd(payouts.availableCents)}</dd>
        </div>
        <div className="border-rule flex justify-between gap-4 border-t py-3">
          <dt>Still clearing</dt>
          <dd className="tabular font-semibold">{formatUsd(payouts.onTheWayCents)}</dd>
        </div>
        {payouts.payouts.map((payout) => (
          <div key={payout.id} className="border-rule flex justify-between gap-4 border-t py-3">
            <dt>
              {fullDate(payout.arrivesAt)}
              <span className="text-ink-soft"> {plainWords(payout.status)}</span>
            </dt>
            <dd className="tabular">{formatUsd(payout.amountCents)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function PayoutsView() {
  const { cinemas, cinema, choose } = useManagedCinema();
  const { data, error, refetch } = usePayouts(cinema?.id ?? '');
  return (
    <>
      <PageHeader
        title="Stripe payouts"
        description="How this cinema is paid for card bookings."
        actions={<CinemaPicker cinemas={cinemas} value={cinema?.slug ?? ''} onChange={choose} />}
      />
      {error ? <ErrorState message={error.message} onRetry={() => void refetch()} /> : null}
      {!data && !error ? <Skeleton className="h-96" aria-busy /> : null}
      {data && cinema ? (
        <div className="space-y-10">
          <AccountStatus payouts={data} cinema={cinema} />
          <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <PaymentTable payments={data.payments} />
            {data.state === 'active' || data.state === 'incomplete' ? (
              <BankPayouts payouts={data} />
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
