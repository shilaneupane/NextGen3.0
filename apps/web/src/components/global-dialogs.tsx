'use client';

import { ConfirmDialog } from '@/components/confirm-dialog';
import { TrailerDialog } from '@/features/movies/components/trailer-dialog';
import { ReviewEditorDialog } from '@/features/reviews/components/review-editor-dialog';

/** Dialogs any page can open. Staff editors are loaded by the staff layout only. */
export function GlobalDialogs() {
  return (
    <>
      <ConfirmDialog />
      <TrailerDialog />
      <ReviewEditorDialog />
    </>
  );
}
