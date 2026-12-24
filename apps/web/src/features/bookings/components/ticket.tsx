import { QrCode } from '@/features/bookings/components/qr-code';
import { FORMAT_LABELS, FULFILMENT_NOTES } from '@/lib/constants';
import { cn, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime, dayAndMonth, weekdayShort } from '@repo/shared';
import Image from 'next/image';

export const isUsable = (booking: Types.Booking) =>
  booking.status === 'confirmed' && !booking.ended;

const stamp = (booking: Types.Booking) => {
  if (booking.status === 'cancelled') return 'Cancelled';
  if (booking.checkedInAt) return 'Used';
  return booking.ended ? 'Finished' : null;
};

export function Ticket({ booking }: { booking: Types.Booking }) {
  const mark = stamp(booking);
  return (
    <article
      aria-label={`Ticket ${booking.code}`}
      className="grid drop-shadow-[0_2px_10px_rgb(0_0_0/0.18)] md:grid-cols-[minmax(0,1fr)_17rem]"
    >
      <div className="bg-card perforated-bottom md:perforated-right flex flex-col">
        <div className="bg-mist relative h-36 overflow-hidden md:h-44">
          {booking.movie.stillUrl ? (
            <Image
              src={booking.movie.stillUrl}
              alt=""
              fill
              priority
              sizes="(min-width: 768px) 760px, 100vw"
              className="object-cover"
            />
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-5 p-6 md:p-7">
          <h2 className="heading title-lg">{booking.movie.title}</h2>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <p className="heading tabular text-3xl">{clockTime(booking.startsAt)}</p>
            <p className="heading text-3xl">
              {weekdayShort(booking.startsAt)} {dayAndMonth(booking.startsAt)}
            </p>
          </div>
          <div className="mt-auto grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <div>
              <p className="font-semibold">{booking.cinema.name}</p>
              <p className="text-ink-soft">{booking.cinema.address}</p>
            </div>
            <div>
              <p className="font-semibold">{booking.screenName}</p>
              <p className="text-ink-soft">
                {joinWords([FORMAT_LABELS[booking.format], booking.movie.certificate])}
              </p>
            </div>
          </div>
          {booking.snacks.length ? (
            <div className="border-rule border-t pt-4">
              <p>
                {booking.snacks
                  .map((s) => `${s.qty} × ${s.name} (${joinWords([s.size, s.flavour])})`)
                  .join('; ')}
              </p>
              <p className="text-ink-soft mt-1">{FULFILMENT_NOTES[booking.fulfilment]}</p>
            </div>
          ) : null}
        </div>
      </div>
      <div
        className={cn(
          'perforated-top md:perforated-left flex flex-col items-center justify-between gap-5 p-6 text-center md:p-7',
          mark ? 'bg-rule' : 'bg-mist'
        )}
      >
        <div>
          <p className="font-medium">{booking.seats.length === 1 ? 'Seat' : 'Seats'}</p>
          <p className="heading mt-0.5 text-3xl">{booking.seats.map((s) => s.seat).join(' ')}</p>
        </div>
        {mark ? (
          <p className="heading border-ink rounded-md border-2 px-4 py-2 text-2xl">{mark}</p>
        ) : booking.ticketToken ? (
          <QrCode value={booking.ticketToken} label="Ticket QR code" className="w-full max-w-52" />
        ) : null}
        <div>
          <p className="heading text-xl tracking-wide">{booking.code}</p>
          {mark ? null : <p className="text-sm">Show this at the door</p>}
        </div>
      </div>
    </article>
  );
}
