'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { MuscleGroupForm } from '../form/muscle-group-form';
import type { MuscleGroupForm_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateMuscleGroupModalProps {
  trigger?: ReactElement;
  muscleGroup: MuscleGroupForm_MuscleGroupFragment;
}

export const UpdateMuscleGroupModal = ({
  trigger,
  muscleGroup,
}: UpdateMuscleGroupModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Muscle Group"
    >
      <MuscleGroupForm muscleGroup={muscleGroup} onClose={close} />
    </Modal>
  );
};
