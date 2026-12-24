import { ManageSnacksView } from '@/features/snacks/components/manage-snacks-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Snacks' };

export default function Page() {
  return <ManageSnacksView />;
}
