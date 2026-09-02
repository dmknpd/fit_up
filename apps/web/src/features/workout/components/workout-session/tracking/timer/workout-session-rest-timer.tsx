'use client';

import { useEffect, useImperativeHandle, useState, type Ref } from 'react';
import { MinusIcon, PlusIcon, TimerIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

const REST_ADJUST_STEP_SECONDS = 30;

export interface WorkoutSessionRestTimerHandle {
  startRest: (seconds: number) => void;
  skipRest: () => void;
  getRestSeconds: () => number | null;
}

export interface WorkoutSessionRestTimerProps {
  ref?: Ref<WorkoutSessionRestTimerHandle>;
  onRestStateChange: (isResting: boolean) => void;
}

export function WorkoutSessionRestTimer({
  ref,
  onRestStateChange,
}: WorkoutSessionRestTimerProps) {
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (timeLeft <= 0) {
      onRestStateChange(false);
      return;
    }

    const timeoutId = window.setTimeout(
      () => setTimeLeft((seconds) => Math.max(0, seconds - 1)),
      1000,
    );

    return () => window.clearTimeout(timeoutId);
  }, [timeLeft, onRestStateChange]);

  useImperativeHandle(
    ref,
    () => ({
      startRest: (seconds) => {
        setRestSeconds(seconds);
        setTimeLeft(seconds);
        onRestStateChange(true);
      },
      skipRest: () => {
        setTimeLeft(0);
        onRestStateChange(false);
      },
      getRestSeconds: () => restSeconds,
    }),
    [restSeconds, onRestStateChange],
  );

  const adjustRest = (delta: number) => {
    const next = Math.max(0, (restSeconds ?? timeLeft) + delta);

    setTimeLeft(next);
    if (next > 0) {
      setRestSeconds(next);
    }
  };

  return (
    <div
      className="flex flex-col items-center gap-6 rounded-xl bg-card p-6"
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
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          className="size-12"
          aria-label="Decrease rest by 30 seconds"
          disabled={timeLeft <= 0}
          onClick={() => adjustRest(-REST_ADJUST_STEP_SECONDS)}
        >
          <MinusIcon className="size-5" />
        </Button>
        <span className="font-medium text-muted-foreground">
          {REST_ADJUST_STEP_SECONDS}s
        </span>
        <Button
          type="button"
          variant="outline"
          className="size-12"
          aria-label="Increase rest by 30 seconds"
          onClick={() => adjustRest(REST_ADJUST_STEP_SECONDS)}
        >
          <PlusIcon className="size-5" />
        </Button>
      </div>
    </div>
  );
}
