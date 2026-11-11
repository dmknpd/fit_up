'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import { EquipmentForm_EquipmentFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteEquipmentMutation = graphql(`
  mutation DeleteEquipment($id: String!) {
    deleteEquipment(id: $id) {
      id
    }
  }
`);

interface DeleteEquipmentModalProps {
  equipment: EquipmentForm_EquipmentFragment;
}

export const DeleteEquipmentModal = ({
  equipment,
}: DeleteEquipmentModalProps) => {
  const [deleteEquipment, { loading }] = useMutation(DeleteEquipmentMutation, {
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
      trigger={
        <Button
          variant="destructive"
          size="icon"
          aria-label={`Delete ${equipment.name}`}
        >
          <TrashIcon />
        </Button>
      }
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
