'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import type { CatListItem_CatFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteCatMutation = graphql(`
  mutation DeleteCat($id: String!) {
    deleteCat(id: $id) {
      id
    }
  }
`);

interface DeleteCatModalProps {
  trigger?: ReactElement;
  cat: CatListItem_CatFragment;
}

export const DeleteCatModal = ({ trigger, cat }: DeleteCatModalProps) => {
  const [deleteCat, { loading }] = useMutation(DeleteCatMutation, {
    update(cache) {
      removeFromCache(cache, 'cats', cat.id);
    },
    onCompleted: () => {
      toast.success(`Cat "${cat.name}" deleted`);
    },
    onError: () => {
      toast.error('Failed to delete cat');
    },
  });

  const handleConfirm = async () => {
    await deleteCat({ variables: { id: cat.id } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Delete Cat"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{cat.name}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
