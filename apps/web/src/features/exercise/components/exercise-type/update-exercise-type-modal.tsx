'use client';

import { Modal } from '@/components/molecules/Modal';
import { ExerciseTypeForm } from './exercise-type-form';

interface UpdateExerciseTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exerciseType: {
    id: string;
    name: string;
  };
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
