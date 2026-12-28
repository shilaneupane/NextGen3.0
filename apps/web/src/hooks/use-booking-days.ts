import { addDays, BOOKING_WINDOW_DAYS, dayKey } from '@repo/shared';
import { useSyncExternalStore } from 'react';

const subscribe = () => () => undefined;
const today = () => dayKey(new Date());
const notKnownYet = () => '';

/**
 * The days on sale, starting today in Nepal. Pages are made ahead of time, maybe yesterday, so the
 * list is empty until the page is open in a browser.
 */
export const useBookingDays = () => {
  const first = useSyncExternalStore(subscribe, today, notKnownYet);
  return first ? Array.from({ length: BOOKING_WINDOW_DAYS }, (_, i) => addDays(first, i)) : [];
};
