import { PlannerView } from '@/features/showtimes/components/planner-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Showtimes' };

export default function Page() {
  return <PlannerView />;
}
