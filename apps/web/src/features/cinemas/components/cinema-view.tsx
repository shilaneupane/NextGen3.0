'use client';

import { ButtonLink } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { Photo } from '@/components/ui/photo';
import { useCinema } from '@/features/cinemas/hooks/use-cinemas';
import { DayTimes } from '@/features/showtimes/components/day-times';
import { FORMAT_LABELS } from '@/lib/constants';
import { sellableSeats } from '@repo/shared';
import { MapPin } from 'lucide-react';

const mapUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export function CinemaView({ slug }: { slug: string }) {
  const { data: cinema, error } = useCinema(slug);

  if (error) {
    return (
      <div className="container-page py-16">
        <EmptyState
          title="Cinema not found"
          description={error.message}
          action={<ButtonLink href="/cinemas">See all cinemas</ButtonLink>}
        />
      </div>
    );
  }
  if (!cinema) {
    return (
      <div className="container-page py-10" aria-busy>
        <Skeleton className="h-120" />
      </div>
    );
  }

  return (
    <>
      <section className="in-the-dark bg-night relative isolate flex min-h-64 items-end overflow-hidden text-white md:min-h-96">
        <div className="absolute inset-0 -z-10">
          <Photo src={cinema.imageUrl} alt="" priority sizes="100vw" className="object-cover" />
          <div className="from-night via-night/65 to-night/10 absolute inset-0 bg-linear-to-t" />
        </div>
        <div className="container-page pt-24 pb-7 md:pb-10">
          <h1 className="heading text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] leading-[1.06] font-extrabold">
            {cinema.name}
          </h1>
          <a
            href={mapUrl(`${cinema.name}, ${cinema.address}`)}
            target="_blank"
            rel="noreferrer"
            className="hover:text-gold mt-3 inline-flex items-start gap-2 font-medium underline underline-offset-4"
          >
            <MapPin className="mt-1 size-4 shrink-0" />
            {cinema.address}
          </a>
          <p className="mt-2 text-white/85">{cinema.amenities.join(', ')}</p>
        </div>
      </section>
      <section className="container-page mt-10">
        <h2 className="heading title-lg mb-4">What is on</h2>
        <DayTimes cinemaId={cinema.id} />
      </section>
      <section className="container-page mt-14">
        <h2 className="heading title-md mb-4">Screens</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {cinema.screens.map((screen) => (
            <li
              key={screen.id}
              className="card flex flex-wrap justify-between gap-x-8 gap-y-1 px-5 py-4"
            >
              <span className="font-semibold">{screen.name}</span>
              <span className="text-ink-soft">
                {FORMAT_LABELS[screen.format]}, {sellableSeats(screen)} seats
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
