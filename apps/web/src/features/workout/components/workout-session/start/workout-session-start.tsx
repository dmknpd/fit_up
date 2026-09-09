'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useSuspenseQuery } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { Spinner } from '@/components/ui/spinner';
import { ROUTES } from '@/lib/routes';
import { ExerciseCard } from '../../workout-plan/detail/exercise-card';
import { ActiveWorkoutSessionGuardQuery } from '../../../guard/active-session-guard.queries';

import {
  GetWorkoutPlanForSessionQuery,
  StartWorkoutSessionMutation,
} from './workout-session-start.queries';

export function WorkoutSessionStart({ slug }: { slug: string }) {
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);

  const { data } = useSuspenseQuery(GetWorkoutPlanForSessionQuery, {
    variables: { slug },
  });

  const plan = data.workoutPlan;

  const exercises = [...plan.exercises].sort(
    (a, b) => a.orderIndex - b.orderIndex,
  );

  const firstExercise = exercises[0];

  const [startWorkoutSession, { error }] = useMutation(
    StartWorkoutSessionMutation,
    {
      update: (cache, { data }) => {
        const session = data?.startWorkoutSession;

        if (!session) {
          return;
        }

        cache.writeQuery({
          query: ActiveWorkoutSessionGuardQuery,
          data: {
            activeWorkoutSession: {
              id: session.id,
            },
          },
        });
      },
      onCompleted: () => {
        router.replace(ROUTES.WORKOUT_CURRENT);
      },
      onError: () => {
        setIsStarting(false);
      },
    },
  );

  const handleReady = () => {
    setIsStarting(true);

    startWorkoutSession({
      variables: {
        input: {
          workoutPlanId: plan.id,
        },
      },
    });
  };

  return (
    <div className="space-y-12 py-12">
      <h1 className="text-center text-2xl font-bold capitalize tracking-tight">
        Workout Plan - {plan.title}
      </h1>

      <div className="flex flex-col items-center gap-3">
        <Button
          size="lg"
          onClick={handleReady}
          disabled={!firstExercise || isStarting}
          className="size-68 rounded-full text-4xl font-bold shadow-lg"
        >
          {isStarting ? <Spinner className="size-10" /> : 'Ready'}
        </Button>

        {isStarting && (
          <p
            className="text-xl text-muted-foreground animate-pulse"
            role="status"
          >
            Starting workout…
          </p>
        )}

        {error && (
          <p className="mt-3 text-center text-sm text-destructive" role="alert">
            Failed to start the session. Please try again.
          </p>
        )}
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <p className="mb-3 font-semibold capitalize text-muted-foreground">
          First exercise
        </p>
        <ExerciseCard {...firstExercise} />
      </div>
    </div>
  );
}

export function WorkoutSessionStartSkeleton() {
  return (
    <div className="flex flex-col items-center gap-8 py-12">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="size-44 rounded-full" />
      <Skeleton className="h-52 w-full max-w-md rounded-xl" />
    </div>
  );
}
