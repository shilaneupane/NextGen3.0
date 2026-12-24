import { ManageMoviesView } from '@/features/movies/components/manage-movies-view';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Films' };

export default function Page() {
  return <ManageMoviesView />;
}
