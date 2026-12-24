import { addDays, BOOKING_WINDOW_DAYS, dayKey } from '@repo/shared';
import { useState } from 'react';

/** The days on sale, starting today in Nepal. */
export const useBookingDays = () => {
  const [days] = useState(() => {
    const today = dayKey(new Date());
    return Array.from({ length: BOOKING_WINDOW_DAYS }, (_, i) => addDays(today, i));
  });
  return days;
};
