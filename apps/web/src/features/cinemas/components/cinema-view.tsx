'use client';

import { ButtonLink } from '@/components/ui/button';
import { Badge, EmptyState, Skeleton } from '@/components/ui/misc';
import { useCinema } from '@/features/cinemas/hooks/use-cinemas';
import { CinemaTimes } from '@/features/showtimes/components/cinema-times';
import { useBookingDays } from '@/hooks/use-booking-days';
import { FORMAT_LABELS } from '@/lib/constants';
import { sellableSeats } from '@repo/shared';
import { MapPin } from 'lucide-react';
import Image from 'next/image';
import { parseAsString, useQueryState } from 'nuqs';

const mapUrl = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export function CinemaView({ slug }: { slug: string }) {
  const { data: cinema, error } = useCinema(slug);
  const days = useBookingDays();
  const [dayParam, setDay] = useQueryState('day', parseAsString.withDefault(''));
  const day = days.includes(dayParam) ? dayParam : (days[0] ?? '');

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
      <section className="bg-night relative h-48 overflow-hidden sm:h-64 lg:h-80">
        {cinema.imageUrl ? (
          <Image
            src={cinema.imageUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : null}
      </section>
      <div className="container-page border-rule border-b pt-6 pb-7">
        <h1 className="heading title-xl">{cinema.name}</h1>
        <a
          href={mapUrl(`${cinema.name}, ${cinema.address}`)}
          target="_blank"
          rel="noreferrer"
          className="hover:text-red mt-2 inline-flex items-start gap-2 font-medium underline underline-offset-4"
        >
          <MapPin className="mt-1 size-4 shrink-0" />
          {cinema.address}
        </a>
        <ul className="mt-4 flex flex-wrap gap-2">
          {cinema.amenities.map((amenity) => (
            <li key={amenity}>
              <Badge>{amenity}</Badge>
            </li>
          ))}
        </ul>
      </div>
      <section className="container-page mt-8">
        <h2 className="heading title-lg mb-4">What is on</h2>
        <CinemaTimes cinemaId={cinema.id} day={day} onDayChange={(value) => void setDay(value)} />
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
