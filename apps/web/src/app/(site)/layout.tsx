import { Hydrated } from '@/components/layouts/hydrated';
import { PageTransition } from '@/components/layouts/page-transition';
import { SiteFooter } from '@/components/layouts/site-footer';
import { SiteHeader } from '@/components/layouts/site-header';
import { cinemasKey, fetchCinemas } from '@/features/cinemas/hooks/use-cinemas';
import type { ReactNode } from 'react';

export const revalidate = 60;

/** The header and footer list the cinemas, so those are loaded here for every page. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <Hydrated queries={[{ queryKey: cinemasKey('public'), queryFn: () => fetchCinemas() }]}>
      <SiteHeader />
      <main id="main">
        <PageTransition>{children}</PageTransition>
      </main>
      <SiteFooter />
    </Hydrated>
  );
}
