import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'nextgen-cinema:my-cinema';
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

const setMyCinema = (slug: string) => {
  localStorage.setItem(STORAGE_KEY, slug);
  listeners.forEach((listener) => listener());
};

/** The cinema a visitor picked in the header, remembered on their device. Empty until they pick one. */
export const useMyCinema = () => {
  const slug = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORAGE_KEY) ?? '',
    () => ''
  );
  return [slug, setMyCinema] as const;
};
