'use client';

import { Button, buttonVariants } from '@/components/ui/button';
import { canPlayTrailer } from '@/features/movies/components/trailer-dialog';
import { dialogHandlers } from '@/lib/dialog-handlers';
import type { Types } from '@/types';
import { Play } from 'lucide-react';

export function TrailerButton({
  movie,
  variant = 'outline',
  size = 'md'
}: {
  movie: Types.Movie;
  variant?: 'outline' | 'night';
  size?: 'md' | 'lg';
}) {
  if (!movie.trailerUrl) return null;
  if (!canPlayTrailer(movie.trailerUrl)) {
    return (
      <a
        href={movie.trailerUrl}
        target="_blank"
        rel="noreferrer"
        className={buttonVariants({ variant, size })}
      >
        <Play /> Watch the trailer
      </a>
    );
  }
  return (
    <Button
      variant={variant}
      size={size}
      onClick={() =>
        dialogHandlers.trailer.openWithPayload({ title: movie.title, url: movie.trailerUrl })
      }
    >
      <Play /> Watch the trailer
    </Button>
  );
}
