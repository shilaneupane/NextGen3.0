'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/misc';
import { dialogHandlers, type ConfirmPayload } from '@/lib/dialog-handlers';
import { useState } from 'react';

function ConfirmBody({ payload }: { payload: ConfirmPayload }) {
  const [pending, setPending] = useState(false);
  const confirm = async () => {
    setPending(true);
    try {
      await payload.onConfirm();
      dialogHandlers.confirm.close();
    } catch {
      // The mutation has already told the person what went wrong, so the dialog stays open for a retry.
    } finally {
      setPending(false);
    }
  };
  return (
    <DialogContent>
      <DialogTitle>{payload.title}</DialogTitle>
      <DialogDescription>{payload.description}</DialogDescription>
      <div className="mt-8 flex flex-wrap justify-end gap-2">
        <DialogClose render={<Button variant="ghost">Go back</Button>} />
        <Button
          variant={payload.tone === 'primary' ? 'primary' : 'danger'}
          disabled={pending}
          onClick={() => void confirm()}
        >
          {pending ? <Spinner /> : null}
          {payload.confirmLabel}
        </Button>
      </div>
    </DialogContent>
  );
}

export function ConfirmDialog() {
  return (
    <Dialog handle={dialogHandlers.confirm}>
      {({ payload }) => (payload ? <ConfirmBody payload={payload as ConfirmPayload} /> : null)}
    </Dialog>
  );
}
