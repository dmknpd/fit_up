'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/ui/modal';
import { ExerciseTypeForm } from './exercise-type-form';
import { Button } from '@/components/atoms/Button';

export const ExerciseTypeModal = () => {
  const [open, setOpen] = useState(false);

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
      <ExerciseTypeForm
        onSuccess={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </Modal>
  );
};
