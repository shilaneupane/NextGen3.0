import { SiteFooter } from '@/components/layouts/site-footer';
import { SiteHeader } from '@/components/layouts/site-header';
import { ButtonLink } from '@/components/ui/button';

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="container-page py-20 md:py-28">
        <h1 className="heading title-xl">We cannot find that page</h1>
        <p className="text-ink-soft mt-3 text-lg">
          It may have moved, or the film may have finished its run.
        </p>
        <ButtonLink href="/" className="mt-7">
          See what is on
        </ButtonLink>
      </main>
      <SiteFooter />
    </>
  );
}
