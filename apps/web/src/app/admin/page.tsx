import { OverviewView } from '@/features/reports/components/overview-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Sales' };

export default function Page() {
  return <OverviewView />;
}
