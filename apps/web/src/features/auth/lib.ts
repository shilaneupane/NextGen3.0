/** Only paths on this site are followed after signing in, so a link cannot send people elsewhere. */
export const safeNext = (value: string | null) =>
  value && /^\/(?![/\\])/.test(value) ? value : '/';

/** Shown in development, and on a hosted demo when the setting is on. */
export const showDemoLogins =
  process.env.NODE_ENV !== 'production' || process.env.NEXT_PUBLIC_SHOW_DEMO_LOGINS === 'true';
