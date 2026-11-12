'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { CatListItem_CatFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';
import { GetCatsQuery } from '../list/cat-list.queries';

const DeleteCatMutation = graphql(`
  mutation DeleteCat($id: String!) {
    deleteCat(id: $id) {
      id
    }
  }
`);

interface DeleteCatModalProps {
  cat: CatListItem_CatFragment;
}

export const DeleteCatModal = ({ cat }: DeleteCatModalProps) => {
  const [deleteCat, { loading }] = useMutation(DeleteCatMutation, {
    refetchQueries: [GetCatsQuery],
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
      trigger={
        <Button
          type="button"
          variant="destructive"
          size="icon"
          aria-label={`Delete ${cat.name}`}
        >
          <TrashIcon />
        </Button>
      }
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
