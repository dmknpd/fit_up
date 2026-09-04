'use client';

import { useEffect, useImperativeHandle, useState, type Ref } from 'react';
import { TimerIcon } from 'lucide-react';

import { formatCountdown } from '@/lib/utils/workout';
import { useCountdown } from './use-countdown';

const PREP_SECONDS = 3;

export type ExerciseTimerState = 'idle' | 'running' | 'done';

export interface WorkoutSessionExerciseTimerHandle {
  startTimer: (durationSeconds: number) => void;
  skip: () => void;
}

export interface WorkoutSessionExerciseTimerProps {
  ref?: Ref<WorkoutSessionExerciseTimerHandle>;
  exerciseName: string;
  onTimerStateChange: (state: ExerciseTimerState) => void;
}

type TimerPhase = 'idle' | 'prep' | 'work';

export function WorkoutSessionExerciseTimer({
  ref,
  exerciseName,
  onTimerStateChange,
}: WorkoutSessionExerciseTimerProps) {
  const { timeLeft, start, stop } = useCountdown();
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [durationSeconds, setDurationSeconds] = useState(0);

  // Transition from the prep countdown into the exercise countdown
  useEffect(() => {
    if (phase !== 'prep' || timeLeft !== 0) return;

    setPhase('work');
    start(durationSeconds);
  }, [phase, timeLeft, durationSeconds, start]);

  // Natural end of the exercise countdown
  useEffect(() => {
    if (phase !== 'work' || timeLeft !== 0) return;

    setPhase('idle');
    onTimerStateChange('done');
  }, [phase, timeLeft, onTimerStateChange]);

  useImperativeHandle(
    ref,
    () => ({
      startTimer: (nextDurationSeconds) => {
        setDurationSeconds(nextDurationSeconds);
        setPhase('prep');
        start(PREP_SECONDS);
        onTimerStateChange('running');
      },
      skip: () => {
        stop();
        setPhase('idle');
        onTimerStateChange('done');
      },
    }),
    [start, stop, onTimerStateChange],
  );

  const isPreparing = phase === 'prep';
  const label = isPreparing
    ? `Get ready. Starting in ${formatCountdown(timeLeft)}`
    : `${exerciseName}. ${formatCountdown(timeLeft)} remaining`;

  return (
    <div
      className="flex flex-col items-center gap-6 rounded-xl bg-card p-6"
      role="timer"
      aria-label={label}
    >
      <span className="flex items-center gap-2 font-semibold text-muted-foreground text-xl capitalize">
        <TimerIcon className="size-6" aria-hidden />
        {isPreparing ? 'Get ready' : exerciseName}
      </span>
      <p className="text-7xl font-bold tabular-nums" aria-hidden="true">
        {formatCountdown(timeLeft)}
      </p>
    </div>
  );
}
