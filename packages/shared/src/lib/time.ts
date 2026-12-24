import { CINEMA_TIMEZONE } from './constants';

/** Nepal is UTC+5:45 all year. */
const OFFSET = '+05:45';

export type DateInput = string | Date;

export const toDate = (value: DateInput) => {
  if (value instanceof Date) return value;
  return new Date(
    value.includes('T') ? value : value.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')
  );
};

const part = (options: Intl.DateTimeFormatOptions, locale = 'en-GB') => {
  const formatter = new Intl.DateTimeFormat(locale, { timeZone: CINEMA_TIMEZONE, ...options });
  return (value: DateInput) => formatter.format(toDate(value));
};

/** Calendar day in Nepal, as yyyy-mm-dd. */
export const dayKey = part({ year: 'numeric', month: '2-digit', day: '2-digit' }, 'en-CA');
/** 24-hour clock time in Nepal, as HH:mm. */
export const clockTime = part({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export const weekdayShort = part({ weekday: 'short' });
export const dayAndMonth = part({ day: 'numeric', month: 'short' });
export const longDay = part({ weekday: 'long', day: 'numeric', month: 'long' });
export const fullDate = part({ day: 'numeric', month: 'short', year: 'numeric' });

/** The instant for a wall-clock day and time in Nepal. */
export const nepalInstant = (day: string, time: string) => new Date(`${day}T${time}:00${OFFSET}`);

export const addDays = (day: string, amount: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
};

export const dayLabel = (day: string, today = dayKey(new Date())) => {
  if (day === today) return 'Today';
  if (day === addDays(today, 1)) return 'Tomorrow';
  return weekdayShort(nepalInstant(day, '12:00'));
};
