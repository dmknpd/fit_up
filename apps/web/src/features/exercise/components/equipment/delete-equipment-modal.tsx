'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { DeleteEquipmentDocument } from '@/lib/graphql/__generated__/graphql';
import { removeFromCache } from '@/lib/apollo/cache';

interface DeleteEquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: {
    id: string;
    name: string;
  };
}

export const DeleteEquipmentModal = ({
  open,
  onOpenChange,
  item,
}: DeleteEquipmentModalProps) => {
  const [deleteEquipment, { loading }] = useMutation(DeleteEquipmentDocument, {
    update(cache) {
      removeFromCache(cache, 'equipments', item.id);
    },
    onCompleted: () => {
      toast.add({
        title: 'Equipment deleted',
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
  });

  const handleConfirm = () => {
    deleteEquipment({ variables: { id: item.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Equipment"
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
