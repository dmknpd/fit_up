'use client';

import { gql } from '@apollo/client';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import {
  DeleteExerciseTypeDocument,
  type ExerciseTypeTable_ExerciseTypeFragment,
} from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    mutation DeleteExerciseType($id: String!) {
      deleteExerciseType(id: $id) {
        id
      }
    }
  `;
}

interface DeleteExerciseTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exerciseType: ExerciseTypeTable_ExerciseTypeFragment;
}

export const DeleteExerciseTypeModal = ({
  open,
  onOpenChange,
  exerciseType,
}: DeleteExerciseTypeModalProps) => {
  const [deleteExerciseType, { loading }] = useMutation(
    DeleteExerciseTypeDocument,
    {
      update(cache) {
        removeFromCache(cache, 'exerciseTypes', exerciseType.id);
      },
      onCompleted: () => {
        toast.success(`Exercise type "${exerciseType.name}" deleted`);
      },
      onError: () => {
        toast.error('Failed to delete');
      },
    },
  );

  const handleConfirm = async () => {
    await deleteExerciseType({ variables: { id: exerciseType.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Exercise Type"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">
            {exerciseType.name}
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