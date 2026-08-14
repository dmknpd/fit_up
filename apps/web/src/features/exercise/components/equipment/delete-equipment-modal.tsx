'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { DeleteEquipmentDocument } from '@/lib/graphql/__generated__/graphql';
import { removeFromCache } from '@/lib/apollo/cache';
import type { EquipmentFieldsFragment } from '@/lib/graphql/__generated__/graphql';

interface DeleteEquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: EquipmentFieldsFragment;
}

export const DeleteEquipmentModal = ({
  open,
  onOpenChange,
  equipment,
}: DeleteEquipmentModalProps) => {
  const [deleteEquipment, { loading }] = useMutation(DeleteEquipmentDocument, {
    update(cache) {
      removeFromCache(cache, 'equipments', equipment.id);
    },
    onCompleted: () => {
      toast.success(`Equipment "${equipment.name}" deleted`);
    },
    onError: () => {
      toast.error('Failed to delete');
    },
  });

  const handleConfirm = async () => {
    await deleteEquipment({ variables: { id: equipment.id } });
  };

  return (
    <ConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Delete Equipment"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-bold">{equipment.name}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
