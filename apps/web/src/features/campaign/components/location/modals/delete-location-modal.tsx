'use client';

import { useMutation } from '@apollo/client/react';
import type { ReactElement } from 'react';

import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import { graphql } from '@/lib/graphql/__generated__';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';

const DeleteLocationMutation = graphql(`
  mutation DeleteLocation($id: String!) {
    deleteLocation(id: $id) {
      id
    }
  }
`);

interface DeleteLocationModalProps {
  location: LocationModel_LocationFragment;
  trigger?: ReactElement;
}

export const DeleteLocationModal = ({
  location,
  trigger,
}: DeleteLocationModalProps) => {
  const [deleteLocation, { loading }] = useMutation(DeleteLocationMutation, {
    update(cache) {
      removeFromCache(cache, 'locations', location.id);
    },
    onCompleted: () => {
      toast.success(`Location "${location.name}" deleted`);
    },
    onError: (error) => {
      toast.error('Failed to delete location', error.message);
    },
  });

  const handleConfirm = async () => {
    await deleteLocation({ variables: { id: location.id } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Delete Location"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{location.name}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
