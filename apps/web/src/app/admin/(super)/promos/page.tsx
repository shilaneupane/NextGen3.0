import { PromosView } from '@/features/promos/components/promos-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Promo codes' };

export default function Page() {
  return <PromosView />;
}
