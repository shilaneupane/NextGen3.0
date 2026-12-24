import { ManageCinemasView } from '@/features/cinemas/components/manage-cinemas-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Cinemas' };

export default function Page() {
  return <ManageCinemasView />;
}
