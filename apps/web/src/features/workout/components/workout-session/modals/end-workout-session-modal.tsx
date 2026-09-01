'use client';

import type { ReactElement } from 'react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { useEndWorkoutSession } from '../../../hooks/use-end-workout-session';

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
  const { endSession, loading } = useEndWorkoutSession(workoutTitle);

  const handleConfirm = async () => {
    await endSession({ variables: { input: { id: sessionId } } });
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
