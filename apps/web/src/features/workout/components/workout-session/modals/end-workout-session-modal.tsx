'use client';

import type { ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { ROUTES } from '@/lib/routes';
import { EndWorkoutSessionEarlyMutation } from './end-workout-session-modal.queries';

interface EndWorkoutSessionModalProps {
  trigger?: ReactElement;
  sessionId: string;
  workoutTitle: string;
}

export const EndWorkoutSessionModal = ({
  trigger,
  sessionId,
  workoutTitle,
}: EndWorkoutSessionModalProps) => {
  const router = useRouter();

  const [endWorkoutSession, { loading }] = useMutation(
    EndWorkoutSessionEarlyMutation,
    {
      update: (cache) => {
        cache.modify({
          fields: {
            activeWorkoutSession: () => null,
          },
        });
      },
      onCompleted: (data) => {
        const xpAwarded = data.endWorkoutSession.xpAwarded;
        toast.success(
          xpAwarded > 0
            ? `Workout "${workoutTitle}" ended. You earned ${xpAwarded} XP.`
            : `Workout "${workoutTitle}" ended.`,
        );
        router.replace(ROUTES.WORKOUTS);
      },
      onError: () => {
        toast.error('Failed to end workout');
      },
    },
  );

  const handleConfirm = async () => {
    await endWorkoutSession({ variables: { input: { id: sessionId } } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="End workout?"
      description={
        <>
          Not all exercises are completed yet. Your progress will be saved and
          XP will be awarded for the sets you have finished.
        </>
      }
      confirmLabel="End workout"
      cancelLabel="Continue workout"
      variant="destructive"
      onConfirm={handleConfirm}
      loading={loading}
    />
  );
};
