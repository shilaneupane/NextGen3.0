import { invalidateBooking, invalidateMyBookings } from '@/features/bookings/hooks/use-bookings';
import { invalidateNotifications } from '@/features/notifications/hooks/use-notifications';
import { invalidateMe } from '@/features/users/hooks/use-me';
import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import { useMutation } from '@tanstack/react-query';

export const fetchPayment = async ({ signal }: FetchOptions, id: string): Promise<Types.Payment> =>
  (
    await parseApiResponse(
      await apiClient.api.checkout[':id'].$get({ param: { id } }, { init: { signal } })
    )
  ).payment;

const query = entityQuery('payment', fetchPayment);

export const paymentKey = query.key;
export const usePayment = (id: string) => query.useEntity([id]);
export const getPaymentState = query.getState;
export const updatePaymentState = query.updateState;
export const prefetchPayment = query.prefetch;
export const invalidatePayment = query.invalidate;

const afterPayment = async (payment: Types.Payment) => {
  updatePaymentState(payment, payment.id);
  if (payment.status !== 'paid') return;
  await Promise.all([
    invalidateBooking(),
    invalidateMyBookings(),
    invalidateNotifications(),
    invalidateMe()
  ]);
};

export const useStartPayment = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.checkout[':id'].start.$post({ param: { id } })),
    onError: toastError
  });

export const usePayDemo = () =>
  useMutation({
    mutationFn: async ({ id, outcome }: { id: string; outcome: 'approve' | 'decline' }) =>
      (
        await parseApiResponse(
          await apiClient.api.checkout[':id'].demo.$post({ param: { id }, json: { outcome } })
        )
      ).payment,
    onSuccess: afterPayment
  });

export const useConfirmPayment = () =>
  useMutation({
    mutationFn: async (id: string) =>
      (await parseApiResponse(await apiClient.api.checkout[':id'].confirm.$post({ param: { id } })))
        .payment,
    onSuccess: afterPayment
  });
