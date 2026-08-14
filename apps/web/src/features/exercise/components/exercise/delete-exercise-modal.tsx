'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import {
  DeleteExerciseDocument,
  ExercisesDocument,
  type ExerciseFieldsFragment,
} from '@/lib/graphql/__generated__/graphql';

interface DeleteExerciseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exercise: ExerciseFieldsFragment;
  onDeleted?: () => void;
}

export const DeleteExerciseModal = ({
  open,
  onOpenChange,
  exercise,
  onDeleted,
}: DeleteExerciseModalProps) => {
  const [deleteExercise, { loading }] = useMutation(DeleteExerciseDocument, {
    refetchQueries: [ExercisesDocument],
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
