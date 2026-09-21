import type { SelectOption } from '@/components/atoms/FormSelect';

const capitalize = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

/** `workout_count` → `Workout count`*/
const humanize = (value: string) =>
  value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      return index === 0 ? capitalize(lower) : lower;
    })
    .join(' ');

export const toSelectOptions = <T extends string>(
  values: Record<string, T>,
): SelectOption<T>[] =>
  Object.values(values).map((value) => ({
    value,
    label: humanize(value),
  }));
