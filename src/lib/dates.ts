import { localeNames, type Lang } from '@/i18n/ui';

const CLUB_TZ = 'Europe/Chisinau';

/**
 * Event dates are stored as club-local wall time ("2026-12-12T10:00").
 * They are parsed as UTC and formatted as UTC so the build machine's
 * timezone never shifts them.
 */
function parse(value: string): Date {
  const [d, t = '00:00'] = value.split('T');
  return new Date(`${d}T${t.length === 5 ? `${t}:00` : t}Z`);
}

function fmt(lang: Lang, value: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(localeNames[lang].intl, { ...options, timeZone: 'UTC' }).format(parse(value));
}

export const dayNumber = (value: string) => String(parse(value).getUTCDate());
export const monthShort = (lang: Lang, value: string) => fmt(lang, value, { month: 'short' }).replace('.', '');
export const weekday = (lang: Lang, value: string) => fmt(lang, value, { weekday: 'long' });
export const timeOf = (value: string) => (value.includes('T') ? value.split('T')[1].slice(0, 5) : '');
export const longDate = (lang: Lang, value: string) =>
  fmt(lang, value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** Today's date in the club's timezone as "YYYY-MM-DD". */
export function clubToday(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: CLUB_TZ }).format(new Date());
}

/** An event stays "upcoming" for the whole day it takes place. */
export const isUpcoming = (value: string) => value.slice(0, 10) >= clubToday();
