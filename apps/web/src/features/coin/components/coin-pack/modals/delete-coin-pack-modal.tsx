'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { CoinPackListItem_CoinPackFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';
import { GetCoinPacksQuery } from '../list/coin-pack-list.queries';

const DeleteCoinPackMutation = graphql(`
  mutation DeleteCoinPack($id: String!) {
    deleteCoinPack(id: $id) {
      id
    }
  }
`);

interface DeleteCoinPackModalProps {
  coinPack: CoinPackListItem_CoinPackFragment;
}

export const DeleteCoinPackModal = ({ coinPack }: DeleteCoinPackModalProps) => {
  const [deleteCoinPack, { loading }] = useMutation(DeleteCoinPackMutation, {
    refetchQueries: [GetCoinPacksQuery],
    onCompleted: () => {
      toast.success(`Coin pack "${coinPack.name}" deleted`);
    },
    onError: () => {
      toast.error('Failed to delete coin pack');
    },
  });

  const handleConfirm = async () => {
    await deleteCoinPack({ variables: { id: coinPack.id } });
  };

  return (
    <ConfirmModal
      trigger={
        <Button
          type="button"
          variant="destructive"
          size="icon"
          aria-label={`Delete ${coinPack.name}`}
        >
          <TrashIcon />
        </Button>
      }
      title="Delete Coin Pack"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{coinPack.name}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
