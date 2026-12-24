'use client';

import { PageHeader } from '@/components/layouts/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { useCheckIn } from '@/features/bookings/hooks/use-bookings';
import { useQrCamera } from '@/features/bookings/hooks/use-qr-camera';
import { FULFILMENT_LABELS } from '@/lib/constants';
import { cn, joinWords } from '@/lib/utils';
import type { Types } from '@/types';
import { clockTime } from '@repo/shared';
import { Camera, CameraOff } from 'lucide-react';
import { useRef, useState } from 'react';

const VERDICTS: Record<Types.CheckInResult['result'], { title: string; box: string }> = {
  admitted: { title: 'Come in', box: 'bg-good text-white' },
  already_used: { title: 'Already used', box: 'bg-red text-white' },
  cancelled: { title: 'Cancelled', box: 'bg-red text-white' },
  wrong_day: { title: 'Wrong day', box: 'bg-gold text-ink' }
};

function Verdict({ result }: { result: Types.CheckInResult }) {
  const { title, box } = VERDICTS[result.result];
  const { booking } = result;
  return (
    <div className={cn('p-7 md:p-10', box)}>
      <p className="heading title-xl">{title}</p>
      {result.result === 'admitted' ? null : (
        <p className="mt-3 text-xl font-semibold">{result.message}</p>
      )}
      <p className="heading mt-6 text-5xl">{booking.seats.map((s) => s.seat).join(' ')}</p>
      <p className="mt-3 text-lg">
        {joinWords([
          booking.customer.name,
          booking.movie.title,
          booking.screenName,
          clockTime(booking.startsAt)
        ])}
      </p>
      {booking.snacks.length ? (
        <p className="mt-2 text-lg">
          {FULFILMENT_LABELS[booking.fulfilment]}:{' '}
          {booking.snacks.map((s) => `${s.qty} × ${s.name}`).join(', ')}
        </p>
      ) : null}
    </div>
  );
}

export function DoorView() {
  const [scanning, setScanning] = useState(false);
  const [code, setCode] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const checkIn = useCheckIn();
  const { videoRef, error: cameraError } = useQrCamera(scanning, (ticket) =>
    checkIn.mutate(ticket)
  );

  return (
    <>
      <PageHeader
        title="Door check"
        description="Scan the QR code on the ticket, or type the ticket code."
      />
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!code.trim()) return;
              checkIn.mutate(code.trim());
              setCode('');
              inputRef.current?.focus();
            }}
          >
            <Field label="Ticket code" htmlFor="ticket-code">
              <div className="flex gap-2">
                <Input
                  ref={inputRef}
                  id="ticket-code"
                  value={code}
                  autoComplete="off"
                  autoCapitalize="characters"
                  onChange={(e) => setCode(e.target.value)}
                />
                <Button type="submit" disabled={checkIn.isPending}>
                  Check
                </Button>
              </div>
            </Field>
          </form>
          <Button variant="outline" className="w-full" onClick={() => setScanning((on) => !on)}>
            {scanning ? <CameraOff /> : <Camera />}
            {scanning ? 'Turn the camera off' : 'Scan with the camera'}
          </Button>
          {scanning ? (
            cameraError ? (
              <p role="alert" className="bg-warn-soft text-warn rounded-md p-4">
                {cameraError}
              </p>
            ) : (
              <video
                ref={videoRef}
                muted
                playsInline
                className="bg-night aspect-square w-full object-cover"
              />
            )
          ) : null}
        </div>
        <div aria-live="assertive">
          {checkIn.error ? (
            <div className="bg-red p-7 text-white md:p-10">
              <p className="heading title-xl">Not valid</p>
              <p className="mt-3 text-xl font-semibold">{checkIn.error.message}</p>
            </div>
          ) : checkIn.data ? (
            <Verdict result={checkIn.data} />
          ) : (
            <div className="bg-mist text-ink-soft p-7 text-lg md:p-10">
              The answer for each ticket shows here.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
