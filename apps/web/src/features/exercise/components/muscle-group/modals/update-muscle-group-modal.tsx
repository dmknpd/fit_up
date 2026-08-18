'use client';

import { Modal } from '@/components/molecules/Modal';
import { MuscleGroupForm } from '../form/muscle-group-form';
import type { MuscleGroupForm_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateMuscleGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  muscleGroup: MuscleGroupForm_MuscleGroupFragment;
}

export const UpdateMuscleGroupModal = ({
  open,
  onOpenChange,
  muscleGroup,
}: UpdateMuscleGroupModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Edit Muscle Group">
      <MuscleGroupForm muscleGroup={muscleGroup} onClose={close} />
    </Modal>
  );
};
