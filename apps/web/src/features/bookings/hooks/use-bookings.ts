import { invalidateNotifications } from '@/features/notifications/hooks/use-notifications';
import { invalidateMe } from '@/features/users/hooks/use-me';
import { apiClient } from '@/lib/api-client';
import { entityQuery } from '@/lib/query-entity';
import { parseApiResponse, toastError, type FetchOptions } from '@/lib/utils';
import type { Types } from '@/types';
import type { BookingInput, SnackOrderInput } from '@repo/shared';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';

export const fetchMyBookings = async ({ signal }: FetchOptions = {}): Promise<Types.Booking[]> =>
  (await parseApiResponse(await apiClient.api.bookings.mine.$get({}, { init: { signal } })))
    .bookings;

const mine = entityQuery('my-bookings', fetchMyBookings);

export const myBookingsKey = mine.key;
export const useMyBookings = (enabled = true) => mine.useEntity([], { enabled });
export const getMyBookingsState = mine.getState;
export const updateMyBookingsState = mine.updateState;
export const prefetchMyBookings = mine.prefetch;
export const invalidateMyBookings = mine.invalidate;

export const fetchBooking = async ({ signal }: FetchOptions, id: string): Promise<Types.Booking> =>
  (
    await parseApiResponse(
      await apiClient.api.bookings[':id'].$get({ param: { id } }, { init: { signal } })
    )
  ).booking;

const single = entityQuery('booking', fetchBooking);

export const bookingKey = single.key;
export const useBooking = (id: string) => single.useEntity([id]);
export const getBookingState = single.getState;
export const updateBookingState = single.updateState;
export const prefetchBooking = single.prefetch;
export const invalidateBooking = single.invalidate;

export type ManagedBookingFilters = {
  q?: string;
  status?: 'confirmed' | 'cancelled';
  page: number;
};

export const fetchManagedBookings = async (
  { signal }: FetchOptions,
  { page, ...filters }: ManagedBookingFilters
): Promise<Types.ManagedBookings> =>
  parseApiResponse(
    await apiClient.api.bookings.manage.$get(
      { query: { ...filters, page: String(page) } },
      { init: { signal } }
    )
  );

const managed = entityQuery('managed-bookings', fetchManagedBookings);

export const managedBookingsKey = managed.key;
export const useManagedBookings = (filters: ManagedBookingFilters) =>
  managed.useEntity([filters], { placeholderData: keepPreviousData });
export const getManagedBookingsState = managed.getState;
export const updateManagedBookingsState = managed.updateState;
export const prefetchManagedBookings = managed.prefetch;
export const invalidateManagedBookings = managed.invalidate;

/** Prices come from the server on every change, so what is shown is what is charged. */
export const useQuote = (input: BookingInput) =>
  useQuery<Types.Quote>({
    queryKey: ['quote', input],
    queryFn: async ({ signal }) =>
      parseApiResponse(
        await apiClient.api.bookings.quote.$post({ json: input }, { init: { signal } })
      ),
    enabled: input.seats.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 0,
    retry: false
  });

export const useCreateBooking = () =>
  useMutation({
    mutationFn: async (json: BookingInput): Promise<Types.HeldBooking> =>
      parseApiResponse(await apiClient.api.bookings.$post({ json })),
    onError: toastError
  });

export const useOrderSnacks = (bookingId: string) =>
  useMutation({
    mutationFn: async (json: SnackOrderInput): Promise<Types.HeldBooking> =>
      parseApiResponse(
        await apiClient.api.bookings[':id'].snacks.$post({ param: { id: bookingId }, json })
      ),
    onError: toastError
  });

export const useReleaseHold = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.bookings[':id'].hold.$delete({ param: { id } })),
    onSuccess: () => invalidateMyBookings(),
    onError: toastError
  });

export const useCancelBooking = () =>
  useMutation({
    mutationFn: async (id: string) =>
      (await parseApiResponse(await apiClient.api.bookings[':id'].cancel.$post({ param: { id } })))
        .booking,
    onSuccess: async (booking) => {
      updateBookingState(booking, booking.id);
      await Promise.all([invalidateMyBookings(), invalidateNotifications(), invalidateMe()]);
      toast.success('Booking cancelled');
    },
    onError: toastError
  });

export const useEmailTicket = () =>
  useMutation({
    mutationFn: async (id: string) =>
      parseApiResponse(await apiClient.api.bookings[':id'].email.$post({ param: { id } })),
    onError: toastError
  });

export const useRefundBooking = () =>
  useMutation({
    mutationFn: async (id: string) =>
      (await parseApiResponse(await apiClient.api.bookings[':id'].refund.$post({ param: { id } })))
        .booking,
    onSuccess: async (booking) => {
      await invalidateManagedBookings();
      toast.success(`${booking.code} is cancelled and refunded`);
    },
    onError: toastError
  });

export const useCheckIn = () =>
  useMutation({
    mutationFn: async (ticket: string): Promise<Types.CheckInResult> =>
      parseApiResponse(await apiClient.api.bookings['check-in'].$post({ json: { ticket } }))
  });
