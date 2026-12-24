'use client';

import { HomeSkeleton } from '@/components/layouts/page-skeletons';
import { ErrorState } from '@/components/ui/misc';
import { Tab, TabPanel, Tabs, TabsList } from '@/components/ui/tabs';
import { CinemaCard } from '@/features/cinemas/components/cinema-card';
import { FilmCard, filmGridClasses } from '@/features/movies/components/film-card';
import { FilmBanner } from '@/features/platform/components/film-banner';
import { QuickBook } from '@/features/platform/components/quick-book';
import { useHome } from '@/features/platform/hooks/use-home';
import { useSnacks } from '@/features/snacks/hooks/use-snacks';
import { MOVIE_STATUS_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { Types } from '@/types';
import { formatUsd } from '@repo/shared';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

const TABS = ['now_showing', 'coming_soon'] as const;

function SectionHeading({ title, href, link }: { title: string; href: string; link: string }) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-4">
      <h2 className="heading title-lg">{title}</h2>
      <Link
        href={href}
        className="text-red shrink-0 font-semibold underline-offset-4 hover:underline"
      >
        {link}
      </Link>
    </div>
  );
}

function FilmTabs({ movies }: { movies: Types.Movie[] }) {
  return (
    <section className="container-page mt-10" aria-label="Films">
      <Tabs defaultValue="now_showing">
        <TabsList>
          {TABS.map((status) => (
            <Tab key={status} value={status} className="heading title-md px-0 pb-3 not-first:ml-7">
              {MOVIE_STATUS_LABELS[status]}
            </Tab>
          ))}
        </TabsList>
        {TABS.map((status) => (
          <TabPanel key={status} value={status}>
            <ul className={cn('stagger', filmGridClasses)}>
              {movies
                .filter((movie) => movie.status === status)
                .map((movie) => (
                  <li key={movie.id}>
                    <FilmCard movie={movie} />
                  </li>
                ))}
            </ul>
          </TabPanel>
        ))}
      </Tabs>
    </section>
  );
}

function SnackRow() {
  const { data: snacks = [] } = useSnacks();
  const shown = snacks.filter((snack) => snack.available).slice(0, 4);
  if (!shown.length) return null;
  return (
    <section className="bg-mist mt-16 py-12">
      <div className="container-page">
        <SectionHeading title="Food and drinks" href="/snacks" link="See the menu" />
        <p className="text-ink-soft -mt-2 mb-6">
          Order with your ticket. We bring it to your seat, or you collect it at the counter.
        </p>
        <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
          {shown.map((snack) => (
            <li key={snack.id}>
              <Link href="/snacks" className="group card card-hover block">
                <div className="relative aspect-[4/3] overflow-hidden">
                  {snack.imageUrl ? (
                    <Image
                      src={snack.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 300px, 46vw"
                      className="ease-out-expo object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : null}
                </div>
                <p className="flex flex-wrap justify-between gap-x-3 px-4 py-3.5 text-sm font-semibold sm:text-base">
                  <span className="group-hover:text-red">{snack.name}</span>
                  <span className="tabular">{formatUsd(snack.basePriceCents)}</span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CinemaRow({ children }: { children: ReactNode }) {
  return (
    <section className="container-page mt-14">
      <SectionHeading title="Our cinemas" href="/cinemas" link="See all" />
      <ul className="grid gap-6 md:grid-cols-3">{children}</ul>
    </section>
  );
}

export function HomeView() {
  const { data: home, error, refetch } = useHome();
  if (error) {
    return (
      <div className="container-page py-16">
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      </div>
    );
  }
  if (!home) return <HomeSkeleton />;

  const showing = home.movies
    .filter((movie) => movie.status === 'now_showing')
    .sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <>
      <h1 className="sr-only">NextGen Cinema: book film tickets</h1>
      <FilmBanner movies={showing.slice(0, 5)} />
      <QuickBook cinemas={home.cinemas} />
      <FilmTabs movies={home.movies} />
      <SnackRow />
      <CinemaRow>
        {home.cinemas.map((cinema) => (
          <li key={cinema.id}>
            <CinemaCard cinema={cinema} />
          </li>
        ))}
      </CinemaRow>
    </>
  );
}
