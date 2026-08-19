'use client';

import { Modal } from '@/components/molecules/Modal';
import { ExerciseTypeForm } from '../form/exercise-type-form';
import type { ExerciseTypeForm_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateExerciseTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exerciseType: ExerciseTypeForm_ExerciseTypeFragment;
}

export const UpdateExerciseTypeModal = ({
  open,
  onOpenChange,
  exerciseType,
}: UpdateExerciseTypeModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Edit Exercise Type">
      <ExerciseTypeForm exerciseType={exerciseType} onClose={close} />
    </Modal>
  );
};
