'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import type { MuscleGroupTable_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteMuscleGroupMutation = graphql(`
  mutation DeleteMuscleGroup($id: String!) {
    deleteMuscleGroup(id: $id) {
      id
    }
  }
`);

interface DeleteMuscleGroupModalProps {
  trigger?: ReactElement;
  muscleGroup: MuscleGroupTable_MuscleGroupFragment;
}

export const DeleteMuscleGroupModal = ({
  trigger,
  muscleGroup,
}: DeleteMuscleGroupModalProps) => {
  const [deleteMuscleGroup, { loading }] = useMutation(
    DeleteMuscleGroupMutation,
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
      trigger={trigger}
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
