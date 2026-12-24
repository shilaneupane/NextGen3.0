'use client';

import { CinemaEditorDialog } from '@/features/cinemas/components/cinema-editor-dialog';
import { ScreenEditorDialog } from '@/features/cinemas/components/screen-editor-dialog';
import { MovieEditorDialog } from '@/features/movies/components/movie-editor-dialog';
import { PromoEditorDialog } from '@/features/promos/components/promo-editor-dialog';
import { ShowtimeDialogs } from '@/features/showtimes/components/showtime-dialogs';
import { SnackEditorDialog } from '@/features/snacks/components/snack-editor-dialog';
import { PeopleDialogs } from '@/features/users/components/people-dialogs';

export function AdminDialogs() {
  return (
    <>
      <ShowtimeDialogs />
      <MovieEditorDialog />
      <ScreenEditorDialog />
      <CinemaEditorDialog />
      <SnackEditorDialog />
      <PeopleDialogs />
      <PromoEditorDialog />
    </>
  );
}
