const MINUTE_SECONDS = 60;
const HOUR_SECONDS = 60 * MINUTE_SECONDS;

const pad = (value: number) => value.toString().padStart(2, '0');

/** `90` → `1m 30s`, `3900` → `1h 05m 00s`, `5` → `5s` */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.ceil(totalSeconds));

  if (seconds < MINUTE_SECONDS) return `${seconds}s`;

  const hours = Math.floor(seconds / HOUR_SECONDS);
  const minutes = Math.floor((seconds % HOUR_SECONDS) / MINUTE_SECONDS);
  const rest = seconds % MINUTE_SECONDS;

  if (hours) return `${hours}h ${pad(minutes)}m ${pad(rest)}s`;

  return rest ? `${minutes}m ${pad(rest)}s` : `${minutes}m`;
}
