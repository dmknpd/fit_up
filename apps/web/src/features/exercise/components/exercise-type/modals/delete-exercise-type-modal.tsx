'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import type { ExerciseTypeTable_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';
import { DeleteExerciseTypeMutation } from './delete-exercise-type-modal.queries';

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
