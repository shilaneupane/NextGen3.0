'use client';

import { Logo } from '@/components/brand/logo';
import { useCinemas } from '@/features/cinemas/hooks/use-cinemas';
import { useSettings } from '@/features/settings/hooks/use-settings';
import Link from 'next/link';
import type { ReactNode } from 'react';

const linkClasses = 'text-haze underline-offset-4 hover:text-white hover:underline';

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

const LINKS = [
  { href: '/movies', label: 'Now showing' },
  { href: '/movies?status=coming_soon', label: 'Coming soon' },
  { href: '/snacks', label: 'Food and drinks' },
  { href: '/tickets', label: 'My tickets' }
];

export function SiteFooter() {
  const { data: cinemas = [] } = useCinemas();
  const { data: settings } = useSettings();
  return (
    <footer className="in-the-dark bg-night mt-20 pt-12 pb-8 text-white max-md:pb-24">
      <div className="container-page grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.6fr_1fr_1.6fr]">
        <Logo className="self-start" />
        <Column title="Our cinemas">
          <ul className="space-y-3">
            {cinemas.map((cinema) => (
              <li key={cinema.id}>
                <Link href={`/cinemas/${cinema.slug}`} className={linkClasses}>
                  {cinema.name}, {cinema.city}
                </Link>
              </li>
            ))}
          </ul>
        </Column>
        <Column title="Book">
          <ul className="space-y-3">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Column>
        <Column title="Cancelling a booking">
          {settings ? (
            <p className="text-haze max-w-[42ch]">
              Full refund up to {settings.freeCancelHours} hours before the film.{' '}
              {settings.partialRefundPercent}% back up to {settings.partialCancelHours} hr before.
              Open the ticket and choose Cancel booking.
            </p>
          ) : null}
        </Column>
      </div>
      <div className="container-page mt-10">
        <p className="border-night-rule text-haze border-t pt-5 text-sm">
          All times are Nepal time. Photos from{' '}
          <a href="https://unsplash.com" className="underline underline-offset-4 hover:text-white">
            Unsplash
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
