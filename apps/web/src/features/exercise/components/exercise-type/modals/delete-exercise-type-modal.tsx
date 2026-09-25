'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import type { ExerciseTypeTable_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteExerciseTypeMutation = graphql(`
  mutation DeleteExerciseType($id: String!) {
    deleteExerciseType(id: $id) {
      id
    }
  }
`);

interface DeleteExerciseTypeModalProps {
  trigger?: ReactElement;
  exerciseType: ExerciseTypeTable_ExerciseTypeFragment;
}

export const DeleteExerciseTypeModal = ({
  trigger,
  exerciseType,
}: DeleteExerciseTypeModalProps) => {
  const [deleteExerciseType, { loading }] = useMutation(
    DeleteExerciseTypeMutation,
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
      trigger={trigger}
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
