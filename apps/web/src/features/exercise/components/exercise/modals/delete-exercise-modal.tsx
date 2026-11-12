'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { ExerciseListItem_ExerciseFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';
import { GetExercisesQuery } from '../list/exercise-list.queries';

const DeleteExerciseMutation = graphql(`
  mutation DeleteExercise($id: String!) {
    deleteExercise(id: $id) {
      id
    }
  }
`);

interface DeleteExerciseModalProps {
  exercise: ExerciseListItem_ExerciseFragment;
  onDeleted?: () => void;
}

export const DeleteExerciseModal = ({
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
      trigger={
        <Button
          variant="destructive"
          size="icon"
          aria-label={`Delete ${exercise.name}`}
        >
          <TrashIcon />
        </Button>
      }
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
