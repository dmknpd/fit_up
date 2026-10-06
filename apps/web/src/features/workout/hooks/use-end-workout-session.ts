'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { toast } from '@/components/ui/toast';
import { ROUTES } from '@/lib/routes';
import { GetWorkoutSessionsHistoryQuery } from '../components/workout-session/history/workout-session-history.queries';
import { EndWorkoutSessionMutation } from '../components/workout-session/tracking/workout-session-tracking.queries';

export function useEndWorkoutSession(workoutTitle: string) {
  const router = useRouter();

  const [endSession, { loading }] = useMutation(EndWorkoutSessionMutation, {
    refetchQueries: [{ query: GetWorkoutSessionsHistoryQuery }],
    update: (cache) => {
      cache.modify({
        fields: {
          activeWorkoutSession: () => null,
        },
      });
    },
    onCompleted: ({ endWorkoutSession: { status } }) => {
      if (status === 'aborted') {
        toast.success(`Workout "${workoutTitle}" ended.`);
      }

      router.replace(ROUTES.HOME);
    },
    onError: () => {
      toast.error('Failed to end workout');
    },
  });

  return { endSession, loading };
}
