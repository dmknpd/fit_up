'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/ui/modal';
import { MuscleGroupForm } from './muscle-group-form';
import { Button } from '@/components/atoms/Button';

export const MuscleGroupModal = () => {
  const [open, setOpen] = useState(false);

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
      <MuscleGroupForm
        onSuccess={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </Modal>
  );
};
