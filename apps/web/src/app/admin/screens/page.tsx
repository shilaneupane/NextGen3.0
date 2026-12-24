import { ScreensView } from '@/features/cinemas/components/screens-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Screens and seats' };

export default function Page() {
  return <ScreensView />;
}
