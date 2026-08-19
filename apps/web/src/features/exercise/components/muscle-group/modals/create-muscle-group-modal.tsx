'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { MuscleGroupForm } from '../form/muscle-group-form';
import { Button } from '@/components/atoms/Button';

export const CreateMuscleGroupModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Muscle Group
        </Button>
      }
      title="Add Muscle Group"
    >
      <MuscleGroupForm onClose={close} />
    </Modal>
  );
};
