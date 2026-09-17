import {
  eachDayOfInterval,
  endOfWeek,
  format,
  startOfDay,
  startOfWeek,
} from 'date-fns';

/** Monday. */
const WEEK_STARTS_ON = 1;
const ACTIVITY_KEY_FORMAT = 'yyyy-MM-dd';

export interface WeeklyActivityPoint {
  key: string;
  label: string;
  date: string;
  workouts: number;
}

export function buildWeeklyActivity(
  dates: (string | Date)[],
  today: Date = new Date(),
): WeeklyActivityPoint[] {
  const perDay = new Map<string, number>();

  for (const date of dates) {
    const key = format(startOfDay(new Date(date)), ACTIVITY_KEY_FORMAT);
    perDay.set(key, (perDay.get(key) ?? 0) + 1);
  }

  return eachDayOfInterval({
    start: startOfWeek(today, { weekStartsOn: WEEK_STARTS_ON }),
    end: endOfWeek(today, { weekStartsOn: WEEK_STARTS_ON }),
  }).map((day) => {
    const key = format(day, ACTIVITY_KEY_FORMAT);

    return {
      key,
      label: format(day, 'EEEEEE'),
      date: format(day, 'dd.MM'),
      workouts: perDay.get(key) ?? 0,
    };
  });
}
