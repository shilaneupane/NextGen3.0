import type { Types } from '@/types';
import { useEffect } from 'react';
import { toast } from 'sonner';

/** Says once after a payment where the ticket went. Opening the page again stays quiet. */
export const usePaidToast = (
  booking: Types.Booking | undefined,
  justPaid: string | null,
  isEmailed: boolean | undefined
) => {
  const id = booking?.id;
  const email = booking?.customer.email;
  const paidCents = booking?.paidCents;
  const confirmed = booking?.status === 'confirmed';
  useEffect(() => {
    if (!id || !justPaid || !confirmed || isEmailed === undefined) return;
    const key = `paid-toast:${id}:${paidCents}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    toast.success(isEmailed ? 'Your ticket is on its way to your email' : 'Your ticket is ready', {
      description: isEmailed
        ? `We are sending it to ${email} with the PDF attached. Look in spam if you cannot see it.`
        : 'Download the PDF here, or find it later in My tickets.',
      duration: 8000
    });
  }, [id, justPaid, confirmed, isEmailed, email, paidCents]);
};
