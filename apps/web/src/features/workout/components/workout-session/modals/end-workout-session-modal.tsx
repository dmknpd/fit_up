'use client';

import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { Button } from '@/components/atoms/Button';
import { useEndWorkoutSession } from '../../../hooks/use-end-workout-session';

interface EndWorkoutSessionModalProps {
  sessionId: string;
  workoutTitle: string;
}

export const EndWorkoutSessionModal = ({
  sessionId,
  workoutTitle,
}: EndWorkoutSessionModalProps) => {
  const { endSession, loading } = useEndWorkoutSession(workoutTitle);

  const handleConfirm = async () => {
    await endSession({ variables: { input: { id: sessionId } } });
  };

  return (
    <ConfirmModal
      trigger={
        <Button variant="destructive" aria-label="End workout">
          End workout
        </Button>
      }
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
