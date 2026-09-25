'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import type { AccessoryListItem_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteAccessoryMutation = graphql(`
  mutation DeleteAccessory($id: String!) {
    deleteAccessory(id: $id) {
      id
    }
  }
`);

interface DeleteAccessoryModalProps {
  trigger?: ReactElement;
  accessory: AccessoryListItem_AccessoryFragment;
}

export const DeleteAccessoryModal = ({
  trigger,
  accessory,
}: DeleteAccessoryModalProps) => {
  const [deleteAccessory, { loading }] = useMutation(DeleteAccessoryMutation, {
    update(cache) {
      removeFromCache(cache, 'accessories', accessory.id);
    },
    onCompleted: () => {
      toast.success(`Accessory "${accessory.name}" deleted`);
    },
    onError: () => {
      toast.error('Failed to delete accessory');
    },
  });

  const handleConfirm = async () => {
    await deleteAccessory({ variables: { id: accessory.id } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Delete Accessory"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{accessory.name}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
