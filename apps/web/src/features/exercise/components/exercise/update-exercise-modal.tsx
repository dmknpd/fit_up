'use client';

import { Modal } from '@/components/molecules/Modal';
import { ExerciseForm } from './exercise-form';
import type { ExerciseFieldsFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateExerciseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: ExerciseFieldsFragment;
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
