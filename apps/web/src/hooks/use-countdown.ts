import { toDate } from '@repo/shared';
import { useEffect, useState } from 'react';

const secondsUntil = (target: string | null) =>
  target ? Math.max(0, Math.round((toDate(target).getTime() - Date.now()) / 1000)) : null;

/** Seconds left until a moment, or null when there is no deadline. */
export const useCountdown = (target: string | null) => {
  const [left, setLeft] = useState(() => secondsUntil(target));
  useEffect(() => {
    const id = setInterval(() => setLeft(secondsUntil(target)), 1000);
    return () => clearInterval(id);
  }, [target]);
  return left;
};
