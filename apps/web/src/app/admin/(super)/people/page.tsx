import { PeopleView } from '@/features/users/components/people-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'People' };

export default function Page() {
  return <PeopleView />;
}
