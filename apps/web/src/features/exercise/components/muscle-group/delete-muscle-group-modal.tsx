'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { DeleteMuscleGroupDocument } from '@/lib/graphql/__generated__/graphql';
import { removeFromCache } from '@/lib/apollo/cache';
import type { MuscleGroupFieldsFragment } from '@/lib/graphql/__generated__/graphql';

interface DeleteMuscleGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  muscleGroup: MuscleGroupFieldsFragment;
}

export const DeleteMuscleGroupModal = ({
  open,
  onOpenChange,
  muscleGroup,
}: DeleteMuscleGroupModalProps) => {
  const [deleteMuscleGroup, { loading }] = useMutation(
    DeleteMuscleGroupDocument,
    {
      update(cache) {
        removeFromCache(cache, 'muscleGroups', muscleGroup.id);
      },
      onCompleted: () => {
        toast.success(`Muscle group "${muscleGroup.name}" deleted`);
      },
      onError: () => {
        toast.error('Failed to delete');
      },
    },
  );

  const handleConfirm = async () => {
    await deleteMuscleGroup({ variables: { id: muscleGroup.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Muscle Group"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">
            {muscleGroup.name}
          </span>
          ?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
