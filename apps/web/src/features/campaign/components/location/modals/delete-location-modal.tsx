'use client';

import { useMutation } from '@apollo/client/react';
import { TrashIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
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
}

export const DeleteLocationModal = ({ location }: DeleteLocationModalProps) => {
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
      trigger={
        <Button
          variant="destructive"
          size="icon"
          aria-label={`Delete ${location.name}`}
        >
          <TrashIcon />
        </Button>
      }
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
