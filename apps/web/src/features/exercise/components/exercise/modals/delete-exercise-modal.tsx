'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { ExerciseListItem_ExerciseFragment } from '@/lib/graphql/__generated__/graphql';
import { DeleteExerciseMutation } from './delete-exercise-modal.queries';
import { GetExercisesQuery } from '../list/exercise-list.queries';

interface DeleteExerciseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: ExerciseListItem_ExerciseFragment;
  onDeleted?: () => void;
}

export const DeleteExerciseModal = ({
  open,
  onOpenChange,
  exercise,
  onDeleted,
}: DeleteExerciseModalProps) => {
  const [deleteExercise, { loading }] = useMutation(DeleteExerciseMutation, {
    refetchQueries: [GetExercisesQuery],
    onCompleted: () => {
      toast.success(`Exercise "${exercise.name}" deleted`);
      onDeleted?.();
    },
    onError: () => {
      toast.error('Failed to delete');
    },
  });

  const handleConfirm = async () => {
    await deleteExercise({ variables: { id: exercise.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Exercise"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{exercise.name}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
