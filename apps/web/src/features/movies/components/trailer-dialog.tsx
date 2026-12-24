'use client';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { dialogHandlers, type TrailerPayload } from '@/lib/dialog-handlers';

const youtubeId = (url: string) =>
  /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{11})/.exec(url)?.[1];

export const canPlayTrailer = (url: string) => Boolean(youtubeId(url));

function TrailerBody({ payload }: { payload: TrailerPayload }) {
  return (
    <DialogContent className="max-w-4xl">
      <DialogTitle>{payload.title}</DialogTitle>
      <iframe
        title={`${payload.title} trailer`}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId(payload.url) ?? ''}?autoplay=1`}
        allow="autoplay; encrypted-media; fullscreen"
        className="bg-night mt-6 aspect-video w-full"
      />
    </DialogContent>
  );
}

export function TrailerDialog() {
  return (
    <Dialog handle={dialogHandlers.trailer}>
      {({ payload }) => (payload ? <TrailerBody payload={payload as TrailerPayload} /> : null)}
    </Dialog>
  );
}
