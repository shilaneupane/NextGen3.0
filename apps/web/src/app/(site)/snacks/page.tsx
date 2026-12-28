import { Hydrated } from '@/components/layouts/hydrated';
import { SnacksView } from '@/features/snacks/components/snacks-view';
import { fetchSnacks, snacksKey } from '@/features/snacks/hooks/use-snacks';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Snacks' };
export const revalidate = 60;

export default function Page() {
  return (
    <Hydrated queries={[{ queryKey: snacksKey(), queryFn: () => fetchSnacks() }]}>
      <Suspense>
        <SnacksView />
      </Suspense>
    </Hydrated>
  );
}
