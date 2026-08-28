'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useSuspenseQuery } from '@apollo/client/react';
import { LogOutIcon, TrophyIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/lib/routes';
import { ExerciseCard } from '../../workout-plan/detail/exercise-card';
import { WorkoutSessionList } from './list/workout-session-list';
import { WorkoutSessionRestTimer } from './workout-session-rest-timer';
import { WorkoutSessionXpProgress } from './workout-session-xp-progress';
import { EndWorkoutSessionModal } from '../modals/end-workout-session-modal';
import {
  CompleteWorkoutSetMutation,
  EndWorkoutSessionMutation,
  GetWorkoutSessionQuery,
} from './workout-session-tracking.queries';

export function WorkoutSessionTracking({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [isEnding, setIsEnding] = useState(false);
  const [isEndModalOpen, setIsEndModalOpen] = useState(false);
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const isResting = restSeconds != null;

  const { data: sessionData } = useSuspenseQuery(GetWorkoutSessionQuery, {
    variables: { id: sessionId },
  });

  const session = sessionData.workoutSession;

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

  const currentIndex = exercises.findIndex((exercise) => {
    const exerciseId = exercise.exercise.id;
    const completedSets = getCompletedSetCount(exerciseId);
    const targetSets = exercise.targetSets;

    return completedSets < targetSets;
  });

  const currentExercise =
    currentIndex !== -1 ? exercises[currentIndex] : undefined;

  const completedSets = currentExercise
    ? getCompletedSetCount(currentExercise.exercise.id)
    : 0;

  const allExercisesCompleted = currentExercise === undefined;

  const handleRestEnd = useCallback(() => setRestSeconds(null), []);

  const [completeSet, { loading: isCompleting, error: completeError }] =
    useMutation(CompleteWorkoutSetMutation, {
      refetchQueries: [
        { query: GetWorkoutSessionQuery, variables: { id: sessionId } },
      ],
    });

  const [endSession, { error: endError }] = useMutation(
    EndWorkoutSessionMutation,
    {
      update: (cache) => {
        cache.modify({
          fields: {
            activeWorkoutSession: () => null,
          },
        });
      },
      onCompleted: () => {
        router.replace(ROUTES.HOME);
      },
      onError: () => {
        setIsEnding(false);
      },
    },
  );

  const handleCompleteSet = async () => {
    if (!currentExercise) return;

    const restSecondsAfterSet = currentExercise.restSeconds;

    await completeSet({
      variables: {
        input: {
          workoutSessionId: sessionId,
          exerciseId: currentExercise.exercise.id,
        },
      },
      awaitRefetchQueries: true,
    });

    const isLastExercise = currentIndex === exercises.length - 1;
    const isFinalSetOfExercise =
      completedSets + 1 >= currentExercise.targetSets;
    const isFinalSetOfWorkout = isLastExercise && isFinalSetOfExercise;

    if (!isFinalSetOfWorkout && restSecondsAfterSet != null) {
      setRestSeconds(restSecondsAfterSet);
    }
  };

  const handleFinishWorkout = () => {
    setIsEnding(true);
    endSession({ variables: { input: { id: sessionId } } });
  };

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold capitalize tracking-tight">
          {session.workoutPlan.title}
        </h1>
        {!allExercisesCompleted && (
          <Button
            variant="destructive"
            onClick={() => setIsEndModalOpen(true)}
            aria-label="End workout"
          >
            End workout
          </Button>
        )}
      </div>

      <WorkoutSessionXpProgress
        totalXp={session.workoutPlan.xpReward}
        currentXp={session.xpProgress}
      />

      {currentExercise && (
        <div className="relative rounded-xl border border-border bg-card p-4">
          <div
            className={restSeconds ? 'invisible' : undefined}
            aria-hidden={restSeconds ? true : false}
          >
            <div className="flex justify-between">
              <p className="mb-3 font-semibold text-muted-foreground text-xl">
                Current exercise
              </p>
              <p className="text-center text-muted-foreground text-lg">
                Set {completedSets} of {currentExercise.targetSets} completed
              </p>
            </div>
            <ExerciseCard {...currentExercise} />
          </div>
          {restSeconds && (
            <div className="absolute inset-0 flex items-center justify-center">
              <WorkoutSessionRestTimer
                restSeconds={restSeconds}
                onRestEnd={handleRestEnd}
              />
            </div>
          )}
        </div>
      )}

      <WorkoutSessionList
        exercises={exercises}
        completedSetCountsByExercise={completedSetCountsByExercise}
        currentIndex={currentIndex}
      />

      {allExercisesCompleted && (
        <div className="flex flex-col items-center gap-4">
          <TrophyIcon className="size-14 text-muted-foreground" aria-hidden />
          <p className="text-muted-foreground text-xl">
            All exercises are done. Ready to wrap up?
          </p>
        </div>
      )}

      {allExercisesCompleted ? (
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
      ) : !isResting ? (
        <Button
          onClick={handleCompleteSet}
          isLoading={isCompleting}
          className="h-14 w-full text-xl font-bold"
        >
          Complete set
        </Button>
      ) : (
        <Button
          onClick={handleRestEnd}
          className="w-full h-14 text-xl font-semibold"
        >
          Skip rest
        </Button>
      )}

      {(completeError || endError) && (
        <p className="text-center text-sm text-destructive" role="alert">
          Something went wrong. Please try again.
        </p>
      )}

      <EndWorkoutSessionModal
        open={isEndModalOpen}
        onOpenChange={setIsEndModalOpen}
        sessionId={sessionId}
        workoutTitle={session.workoutPlan.title}
      />
    </div>
  );
}

export function WorkoutSessionTrackingSkeleton() {
  return (
    <div className="flex flex-col gap-7 py-8">
      <Skeleton className="h-8 w-48" />
      <div className="space-y-2">
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
        <Skeleton className="h-12 w-full rounded-full" />
      </div>
      <Skeleton className="h-74 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  );
}
