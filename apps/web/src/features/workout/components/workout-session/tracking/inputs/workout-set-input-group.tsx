'use client';

import { useImperativeHandle, useRef, type Ref } from 'react';
import { useQuery } from '@apollo/client/react';

import { GetExerciseLastMetricsQuery } from '../workout-session-tracking.queries';
import { WorkoutSetDurationInput } from './workout-set-duration-input';
import type { WorkoutSetDurationInputHandle } from './workout-set-duration-input';
import { WorkoutSetRepsInput } from './workout-set-reps-input';
import type { WorkoutSetRepsInputHandle } from './workout-set-reps-input';
import { WorkoutSetWeightInput } from './workout-set-weight-input';
import type { WorkoutSetWeightInputHandle } from './workout-set-weight-input';

export interface WorkoutSetInputGroupHandle {
  getWeight: () => number | undefined;
  getReps: () => number | undefined;
  getDurationSeconds: () => number | undefined;
  collapse: () => void;
}

interface WorkoutSetInputGroupProps {
  exerciseId?: string;
  workoutPlanId?: string;
  targetReps?: number | null;
  targetDurationSeconds?: number | null;
  disabled?: boolean;
  ref?: Ref<WorkoutSetInputGroupHandle>;
}

export const WorkoutSetInputGroup = ({
  exerciseId,
  workoutPlanId,
  targetReps,
  targetDurationSeconds,
  disabled,
  ref,
}: WorkoutSetInputGroupProps) => {
  const weightInputRef = useRef<WorkoutSetWeightInputHandle>(null);
  const repsInputRef = useRef<WorkoutSetRepsInputHandle>(null);
  const durationInputRef = useRef<WorkoutSetDurationInputHandle>(null);

  const { data, loading } = useQuery(GetExerciseLastMetricsQuery, {
    variables: {
      input: {
        exerciseId: exerciseId ?? '',
        workoutPlanId: workoutPlanId ?? '',
      },
    },
    fetchPolicy: 'network-only',
    skip: !exerciseId || !workoutPlanId,
  });

  const lastMetrics = data?.myExerciseLastMetrics;
  const lastWeight = lastMetrics?.weight ?? null;
  const lastReps = lastMetrics?.reps ?? null;
  const lastDurationSeconds = lastMetrics?.durationSeconds ?? null;

  useImperativeHandle(
    ref,
    () => ({
      getWeight: () => weightInputRef.current?.getWeight(),
      getReps: () => repsInputRef.current?.getReps(),
      getDurationSeconds: () => durationInputRef.current?.getDurationSeconds(),
      collapse: () => {
        weightInputRef.current?.collapse();
        repsInputRef.current?.collapse();
        durationInputRef.current?.collapse();
      },
    }),
    [],
  );

  return (
    <div className="flex flex-col gap-2">
      <WorkoutSetWeightInput
        ref={weightInputRef}
        lastWeight={lastWeight}
        loading={loading}
        disabled={disabled}
      />
      {targetReps && (
        <WorkoutSetRepsInput
          ref={repsInputRef}
          defaultReps={targetReps}
          lastReps={lastReps}
          loading={loading}
          disabled={disabled}
        />
      )}
      {targetDurationSeconds && (
        <WorkoutSetDurationInput
          ref={durationInputRef}
          defaultDurationSeconds={targetDurationSeconds}
          lastDurationSeconds={lastDurationSeconds}
          loading={loading}
          disabled={disabled}
        />
      )}
    </div>
  );
};
