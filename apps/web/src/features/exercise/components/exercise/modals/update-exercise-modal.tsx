'use client';

import { Modal } from '@/components/molecules/Modal';
import { ExerciseForm } from '../form/exercise-form';
import type { ExerciseForm_ExerciseFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateExerciseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: ExerciseForm_ExerciseFragment;
}

export const UpdateExerciseModal = ({
  open,
  onOpenChange,
  exercise,
}: UpdateExerciseModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Edit Exercise">
      <ExerciseForm exercise={exercise} onClose={close} />
    </Modal>
  );
};
