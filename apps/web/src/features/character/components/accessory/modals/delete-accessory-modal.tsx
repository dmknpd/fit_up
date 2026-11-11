'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { AccessoryListItem_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';
import { GetAccessoriesQuery } from '../list/accessory-list.queries';

const DeleteAccessoryMutation = graphql(`
  mutation DeleteAccessory($id: String!) {
    deleteAccessory(id: $id) {
      id
    }
  }
`);

interface DeleteAccessoryModalProps {
  accessory: AccessoryListItem_AccessoryFragment;
}

export const DeleteAccessoryModal = ({
  accessory,
}: DeleteAccessoryModalProps) => {
  const [deleteAccessory, { loading }] = useMutation(DeleteAccessoryMutation, {
    refetchQueries: [GetAccessoriesQuery],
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
      trigger={
        <Button
          type="button"
          variant="destructive"
          size="icon"
          aria-label={`Delete ${accessory.name}`}
        >
          <TrashIcon />
        </Button>
      }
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
