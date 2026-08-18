'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { ExerciseForm } from '../form/exercise-form';
import { Button } from '@/components/atoms/Button';

export const CreateExerciseModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Exercise
        </Button>
      }
      title="Add Exercise"
    >
      <ExerciseForm onClose={close} />
    </Modal>
  );
};
