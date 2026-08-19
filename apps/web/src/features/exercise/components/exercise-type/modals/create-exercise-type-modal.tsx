'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { ExerciseTypeForm } from '../form/exercise-type-form';
import { Button } from '@/components/atoms/Button';

export const CreateExerciseTypeModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Exercise Type
        </Button>
      }
      title="Add Exercise Type"
    >
      <ExerciseTypeForm onClose={close} />
    </Modal>
  );
};
