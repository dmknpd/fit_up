'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { ExerciseTypeForm } from '../form/exercise-type-form';
import type { ExerciseTypeForm_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateExerciseTypeModalProps {
  trigger?: ReactElement;
  exerciseType: ExerciseTypeForm_ExerciseTypeFragment;
}

export const UpdateExerciseTypeModal = ({
  trigger,
  exerciseType,
}: UpdateExerciseTypeModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Exercise Type"
    >
      <ExerciseTypeForm exerciseType={exerciseType} onClose={close} />
    </Modal>
  );
};
