import { PayoutsView } from '@/features/payouts/components/payouts-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Stripe payouts' };

export default function Page() {
  return <PayoutsView />;
}
