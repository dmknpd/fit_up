'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { DeleteMuscleGroupDocument } from '@/lib/graphql/__generated__/graphql';
import { removeFromCache } from '@/lib/apollo/cache';

interface DeleteMuscleGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: {
    id: string;
    name: string;
  };
}

export const DeleteMuscleGroupModal = ({
  open,
  onOpenChange,
  item,
}: DeleteMuscleGroupModalProps) => {
  const [deleteMuscleGroup, { loading }] = useMutation(
    DeleteMuscleGroupDocument,
    {
      update(cache) {
        removeFromCache(cache, 'muscleGroups', item.id);
      },
      onCompleted: () => {
        toast.add({
          title: 'Muscle group deleted',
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
    deleteMuscleGroup({ variables: { id: item.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Muscle Group"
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
