import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';

import type { SelectOption } from '@/components/atoms/FormSelect';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), 'dd.MM.yyyy');
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), 'dd.MM.yyyy HH:mm');
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export function formatPercent(ratio: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(ratio);
}

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

/** `workout_count` → `Workout count`*/
export function humanize(value: string): string {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      return index === 0 ? capitalize(lower) : lower;
    })
    .join(' ');
}

type LabelMode = 'humanize' | 'raw';

export const toSelectOptions = <T extends string>(
  values: Record<string, T>,
  mode: LabelMode = 'humanize',
): SelectOption<T>[] =>
  Object.values(values).map((value) => ({
    value,
    label: mode === 'raw' ? value : humanize(value),
  }));
