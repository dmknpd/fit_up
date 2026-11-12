'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { ExerciseTypeForm } from '../form/exercise-type-form';
import type { ExerciseTypeForm_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateExerciseTypeModalProps {
  exerciseType: ExerciseTypeForm_ExerciseTypeFragment;
}

export const UpdateExerciseTypeModal = ({
  exerciseType,
}: UpdateExerciseTypeModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          variant="secondary"
          size="icon"
          aria-label={`Edit ${exerciseType.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Exercise Type"
    >
      <ExerciseTypeForm exerciseType={exerciseType} onClose={close} />
    </Modal>
  );
};
