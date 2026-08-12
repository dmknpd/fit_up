'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { DeleteExerciseTypeDocument } from '@/lib/graphql/__generated__/graphql';
import { removeFromCache } from '@/lib/apollo/cache';

interface DeleteExerciseTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: {
    id: string;
    name: string;
  };
}

export const DeleteExerciseTypeModal = ({
  open,
  onOpenChange,
  item,
}: DeleteExerciseTypeModalProps) => {
  const [deleteExerciseType, { loading }] = useMutation(
    DeleteExerciseTypeDocument,
    {
      update(cache) {
        removeFromCache(cache, 'exerciseTypes', item.id);
      },
      onCompleted: () => {
        toast.add({
          title: 'Exercise type deleted',
          description: `"${item.name}" has been deleted.`,
          type: 'success',
        });
      },
      onError: () => {
        toast.add({
          title: 'Failed to delete',
          description: 'Something went wrong. Please try again.',
          type: 'error',
        });
      },
    },
  );

  const handleConfirm = () => {
    deleteExerciseType({ variables: { id: item.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Exercise Type"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{item.name}</span>? This
          action cannot be undone.
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
