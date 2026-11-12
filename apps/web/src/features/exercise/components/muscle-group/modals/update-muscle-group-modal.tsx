'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { MuscleGroupForm } from '../form/muscle-group-form';
import type { MuscleGroupForm_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateMuscleGroupModalProps {
  muscleGroup: MuscleGroupForm_MuscleGroupFragment;
}

export const UpdateMuscleGroupModal = ({
  muscleGroup,
}: UpdateMuscleGroupModalProps) => {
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
          aria-label={`Edit ${muscleGroup.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Muscle Group"
    >
      <MuscleGroupForm muscleGroup={muscleGroup} onClose={close} />
    </Modal>
  );
};
