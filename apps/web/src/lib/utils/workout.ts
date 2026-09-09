const DEFAULT_SET_DURATION_SECONDS = 60;
const DEFAULT_REST_SECONDS = 60;

export function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function formatSeconds(seconds?: number | null): string | null {
  if (seconds == null) return null;

  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;

  if (minutes === 0) return `${rest}s`;
  if (rest === 0) return `${minutes}m`;
  return `${minutes}m ${rest}s`;
}

export function formatMinutes(seconds: number): string {
  return `${Math.ceil(seconds / 60)} minutes`;
}

export function calculateWorkoutDurationSeconds(
  exercises: Array<{
    targetSets: number;
    targetDurationSeconds?: number | null;
    restSeconds?: number | null;
  }>,
): number {
  let total = 0;

  exercises.forEach((planExercise, index) => {
    const setDuration =
      planExercise.targetDurationSeconds ?? DEFAULT_SET_DURATION_SECONDS;
    const rest = planExercise.restSeconds ?? DEFAULT_REST_SECONDS;

    total += planExercise.targetSets * setDuration;
    total += Math.max(planExercise.targetSets - 1, 0) * rest;

    // Rest between exercises (not after the last one)
    if (index < exercises.length - 1) total += rest;
  });

  return total;
}
