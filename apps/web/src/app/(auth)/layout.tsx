import { PageTransition } from '@/components/layouts/page-transition';
import { SiteFooter } from '@/components/layouts/site-footer';
import { SiteHeader } from '@/components/layouts/site-header';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="bg-mist px-4 py-10 md:py-16">
        <PageTransition className="card mx-auto w-full max-w-md p-6 md:p-9">
          {children}
        </PageTransition>
      </main>
      <div className="[&>footer]:mt-0">
        <SiteFooter />
      </div>
    </>
  );
}
