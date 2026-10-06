import { tz } from '@date-fns/tz';
import { endOfDay, endOfWeek, startOfDay } from 'date-fns';

const UTC = tz('UTC');

const asPlainDate = (date: Date): Date => new Date(date.getTime());

/** Start of the UTC calendar day, e.g. `2026-01-15T00:00:00.000Z` */
export function startOfUtcDay(date: Date): Date {
  return asPlainDate(startOfDay(date, { in: UTC }));
}

/** End of the UTC calendar day, e.g. `2026-01-15T23:59:59.999Z` */
export function endOfUtcDay(date: Date): Date {
  return asPlainDate(endOfDay(date, { in: UTC }));
}

/** End of the UTC calendar week (Monday–Sunday), i.e. Sunday `23:59:59.999Z` */
export function endOfUtcWeek(date: Date): Date {
  return asPlainDate(endOfWeek(date, { weekStartsOn: 1, in: UTC }));
}
