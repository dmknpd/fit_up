'use client';

import { useEffect, useState } from 'react';
import { TimerIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export type WorkoutSessionRestTimerProps = {
  restSeconds: number;
  onRestEnd: () => void;
};

export function WorkoutSessionRestTimer({
  restSeconds,
  onRestEnd,
}: WorkoutSessionRestTimerProps) {
  const [endsAt] = useState(() => Date.now() + restSeconds * 1000);
  const [now, setNow] = useState(() => Date.now());

  const timeLeft = Math.max(0, Math.ceil((endsAt - now) / 1000));

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) {
      onRestEnd();
    }
  }, [timeLeft, onRestEnd]);

  return (
    <div
      className="flex flex-col items-center gap-6 rounded-xl border border-border bg-card p-6"
      role="timer"
      aria-label={`Rest time remaining: ${formatCountdown(timeLeft)}`}
    >
      <span className="flex items-center gap-2 font-semibold text-muted-foreground text-xl">
        <TimerIcon className="size-6" aria-hidden />
        Rest
      </span>
      <p className="text-7xl font-bold tabular-nums" aria-hidden="true">
        {formatCountdown(timeLeft)}
      </p>
      <Button
        onClick={onRestEnd}
        variant="secondary"
        className="w-full h-14 text-xl font-semibold"
      >
        Skip rest
      </Button>
    </div>
  );
}
