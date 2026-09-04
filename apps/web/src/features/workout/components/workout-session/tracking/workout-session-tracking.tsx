'use client';

import { useMemo, useRef, useState } from 'react';
import { useMutation, useSuspenseQuery } from '@apollo/client/react';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { TrophyIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { useEndWorkoutSession } from '../../../hooks/use-end-workout-session';
import { ExerciseCard } from '../../workout-plan/detail/exercise-card';
import { WorkoutSessionExerciseList } from './exercise-list/workout-session-exercise-list';
import {
  WorkoutSessionRestTimer,
  type WorkoutSessionRestTimerHandle,
} from './timer/workout-session-rest-timer';
import {
  WorkoutSessionExerciseTimer,
  type WorkoutSessionExerciseTimerHandle,
  type ExerciseTimerState,
} from './timer/workout-session-exercise-timer';
import { WorkoutSessionXpProgress } from './xp-progress/workout-session-xp-progress';
import { EndWorkoutSessionModal } from '../modals/end-workout-session-modal';
import { WorkoutSetRepsInput } from './inputs/workout-set-reps-input';
import type { WorkoutSetRepsInputHandle } from './inputs/workout-set-reps-input';
import { WorkoutSetWeightInput } from './inputs/workout-set-weight-input';
import type { WorkoutSetWeightInputHandle } from './inputs/workout-set-weight-input';
import { WorkoutSetDurationInput } from './inputs/workout-set-duration-input';
import type { WorkoutSetDurationInputHandle } from './inputs/workout-set-duration-input';

import {
  CompleteWorkoutSetMutation,
  GetActiveWorkoutSessionQuery,
} from './workout-session-tracking.queries';
import { cn } from '@/lib/utils';

export function WorkoutSessionTracking() {
  const { data: sessionData } = useSuspenseQuery(GetActiveWorkoutSessionQuery, {
    fetchPolicy: 'network-only',
  });

  const session = sessionData.activeWorkoutSession!;

  // Progress per exercise
  const exercises = useMemo(
    () =>
      [...session.workoutPlan.exercises].sort(
        (a, b) => a.orderIndex - b.orderIndex,
      ),
    [session],
  );

  const completedSetCountsByExercise = useMemo(() => {
    const counts = new Map<string, number>();

    for (const log of session.logs) {
      const currentCount = counts.get(log.exerciseId) ?? 0;
      const newCount = currentCount + 1;

      counts.set(log.exerciseId, newCount);
    }

    return counts;
  }, [session]);

  const getCompletedSetCount = (exerciseId: string) =>
    completedSetCountsByExercise.get(exerciseId) ?? 0;

  // Current exercise & set
  const currentExerciseIndex = exercises.findIndex((exercise) => {
    const exerciseId = exercise.exercise.id;
    const completedSets = getCompletedSetCount(exerciseId);
    const targetSets = exercise.targetSets;

    return completedSets < targetSets;
  });

  const currentExercise =
    currentExerciseIndex !== -1 ? exercises[currentExerciseIndex] : undefined;

  const currentExerciseId = currentExercise?.exercise.id;

  const completedSets = currentExercise
    ? getCompletedSetCount(currentExercise.exercise.id)
    : 0;

  const allExercisesCompleted = !currentExercise;

  // Set input refs (weight, reps, duration)
  const weightInputRef = useRef<WorkoutSetWeightInputHandle>(null);
  const repsInputRef = useRef<WorkoutSetRepsInputHandle>(null);
  const durationInputRef = useRef<WorkoutSetDurationInputHandle>(null);

  // Timer state: rest and exercise timers
  // exerciseTimerState: 'idle' -> 'running' (prep/work) -> 'done' (finished/skipped)
  const timerRef = useRef<WorkoutSessionRestTimerHandle>(null);
  const [isRestTimerActive, setIsRestTimerActive] = useState(false);

  const exerciseTimerRef = useRef<WorkoutSessionExerciseTimerHandle>(null);
  const [exerciseTimerState, setExerciseTimerState] =
    useState<ExerciseTimerState>('idle');

  // Derived UI flags
  const isExerciseTimerActive = exerciseTimerState === 'running';
  const isDurationExercise = !!currentExercise?.targetDurationSeconds;

  // Mutations
  const [completeSet, { loading: isCompleting }] = useMutation(
    CompleteWorkoutSetMutation,
    {
      refetchQueries: [{ query: GetActiveWorkoutSessionQuery }],
      onError: (error) => {
        const serverMessage = CombinedGraphQLErrors.is(error)
          ? error.errors[0]?.message
          : undefined;

        toast.error('Failed to complete set', serverMessage);
      },
    },
  );

  const { endSession, loading: isEnding } = useEndWorkoutSession(
    session.workoutPlan.title,
  );

  // Handlers
  const handleCompleteSet = async () => {
    if (!currentExercise) return;

    const weight = weightInputRef.current?.getWeight();
    const reps = repsInputRef.current?.getReps();
    const durationSeconds = durationInputRef.current?.getDurationSeconds();

    const restSecondsAfterSet =
      timerRef.current?.getRestSeconds() ?? currentExercise.restSeconds;

    await completeSet({
      variables: {
        input: {
          workoutSessionId: session.id,
          exerciseId: currentExercise.exercise.id,
          weight: weight || null,
          reps: reps || null,
          durationSeconds: durationSeconds || null,
          restSeconds: restSecondsAfterSet || null,
        },
      },
      awaitRefetchQueries: true,
    });

    weightInputRef.current?.collapse();
    repsInputRef.current?.collapse();
    durationInputRef.current?.collapse();

    setExerciseTimerState('idle');

    const isLastExercise = currentExerciseIndex === exercises.length - 1;
    const isFinalSetOfExercise =
      completedSets + 1 >= currentExercise.targetSets;
    const isFinalSetOfWorkout = isLastExercise && isFinalSetOfExercise;

    if (!isFinalSetOfWorkout && restSecondsAfterSet != null) {
      timerRef.current?.startRest(restSecondsAfterSet);
    }
  };

  const handleSkipRest = () => {
    timerRef.current?.skipRest();
  };

  const handleStartExerciseTimer = () => {
    if (!currentExercise?.targetDurationSeconds) return;

    const durationSeconds =
      durationInputRef.current?.getDurationSeconds() ??
      currentExercise.targetDurationSeconds;

    exerciseTimerRef.current?.startTimer(durationSeconds);
  };

  const handleSkipExerciseTimer = () => {
    exerciseTimerRef.current?.skip();
  };

  const handleFinishWorkout = () => {
    endSession({ variables: { input: { id: session.id } } });
  };

  // Action buttons
  const renderPrimaryAction = () => {
    if (allExercisesCompleted) {
      return (
        <div className="flex flex-col items-center gap-3">
          <Button
            onClick={handleFinishWorkout}
            isLoading={isEnding}
            className="h-14 w-full text-xl font-bold"
          >
            Finish workout
          </Button>
          {isEnding && (
            <p
              className="text-lg text-muted-foreground animate-pulse"
              role="status"
            >
              Finishing workout…
            </p>
          )}
        </div>
      );
    }

    if (isRestTimerActive) {
      return (
        <Button
          onClick={handleSkipRest}
          className="w-full h-14 text-xl font-semibold"
        >
          Skip rest
        </Button>
      );
    }

    if (isDurationExercise && exerciseTimerState === 'idle') {
      return (
        <Button
          onClick={handleStartExerciseTimer}
          className="h-14 w-full text-xl font-bold"
        >
          Start timer
        </Button>
      );
    }

    if (isDurationExercise && exerciseTimerState === 'running') {
      return (
        <Button
          onClick={handleSkipExerciseTimer}
          className="w-full h-14 text-xl font-semibold"
        >
          Skip timer
        </Button>
      );
    }

    return (
      <Button
        onClick={handleCompleteSet}
        isLoading={isCompleting}
        className="h-14 w-full text-xl font-bold"
      >
        Complete set
      </Button>
    );
  };

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold capitalize tracking-tight">
          {session.workoutPlan.title}
        </h1>
        {!allExercisesCompleted && (
          <EndWorkoutSessionModal
            sessionId={session.id}
            workoutTitle={session.workoutPlan.title}
            trigger={
              <Button variant="destructive" aria-label="End workout">
                End workout
              </Button>
            }
          />
        )}
      </div>

      <WorkoutSessionXpProgress
        totalXp={session.workoutPlan.xpReward}
        currentXp={session.xpProgress}
      />

      {currentExercise && (
        <div className="relative rounded-xl border border-border bg-card p-4 overflow-hidden">
          <div
            className={cn(
              'space-y-2',
              (isRestTimerActive || isExerciseTimerActive) && 'invisible',
            )}
            aria-hidden={isRestTimerActive || isExerciseTimerActive}
          >
            <div className="flex justify-between items-center">
              <p className="font-semibold text-muted-foreground text-lg sm:text-xl">
                Current exercise
              </p>
              <p className="text-center text-muted-foreground sm:text-lg">
                Set {completedSets} of {currentExercise.targetSets} completed
              </p>
            </div>
            <ExerciseCard {...currentExercise} />
            <WorkoutSetWeightInput
              key={`weight-${currentExerciseId}`}
              ref={weightInputRef}
              exerciseId={currentExerciseId}
              workoutPlanId={session.workoutPlan.id}
              disabled={isCompleting}
            />
            {currentExercise.targetReps && (
              <WorkoutSetRepsInput
                key={`reps-${currentExerciseId}`}
                ref={repsInputRef}
                exerciseId={currentExerciseId}
                workoutPlanId={session.workoutPlan.id}
                defaultReps={currentExercise.targetReps}
                disabled={isCompleting}
              />
            )}

            {currentExercise.targetDurationSeconds && (
              <WorkoutSetDurationInput
                key={`duration-${currentExerciseId}`}
                ref={durationInputRef}
                exerciseId={currentExerciseId}
                workoutPlanId={session.workoutPlan.id}
                defaultDurationSeconds={currentExercise.targetDurationSeconds}
                disabled={isCompleting}
              />
            )}
          </div>
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center',
              !isRestTimerActive && 'hidden',
            )}
          >
            <WorkoutSessionRestTimer
              ref={timerRef}
              onRestStateChange={setIsRestTimerActive}
            />
          </div>
          <div
            className={cn(
              'absolute inset-0 flex items-center justify-center',
              !isExerciseTimerActive && 'hidden',
            )}
          >
            <WorkoutSessionExerciseTimer
              ref={exerciseTimerRef}
              exerciseName={currentExercise.exercise.name}
              onTimerStateChange={setExerciseTimerState}
            />
          </div>
        </div>
      )}

      <WorkoutSessionExerciseList
        exercises={exercises}
        completedSetCountsByExercise={completedSetCountsByExercise}
        currentExerciseIndex={currentExerciseIndex}
      />

      {allExercisesCompleted && (
        <div className="flex flex-col items-center gap-4">
          <TrophyIcon className="size-14 text-muted-foreground" aria-hidden />
          <p className="text-muted-foreground text-xl">
            All exercises are done. Ready to wrap up?
          </p>
        </div>
      )}

      {renderPrimaryAction()}
    </div>
  );
}

export function WorkoutSessionTrackingSkeleton() {
  return (
    <div className="flex flex-col gap-7 py-10">
      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-6 w-28" />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-6 w-16 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-5 w-full rounded-full" />
      </div>
      <Skeleton className="h-80 w-full rounded-xl" />
      <div className="space-y-2">
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
      <Skeleton className="h-14 w-full rounded-xl" />
    </div>
  );
}
