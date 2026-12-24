import { RequireRole } from '@/components/auth/require-role';
import { PaymentView } from '@/features/checkout/components/payment-view';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Pay', robots: { index: false } };

export default async function PayPage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  return (
    <Suspense>
      <RequireRole>
        <PaymentView paymentId={paymentId} />
      </RequireRole>
    </Suspense>
  );
}
