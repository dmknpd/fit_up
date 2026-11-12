'use client';

import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { GetCoinBalanceQuery } from '@/features/coin/components/coin-balance/coin-balance.queries';
import { graphql } from '@/lib/graphql/__generated__';
import type { CatListItem_CatFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';

const PurchaseCatMutation = graphql(`
  mutation PurchaseCat($catId: ID!) {
    purchaseCat(catId: $catId) {
      balance
      cat {
        id
        isOwned
      }
    }
  }
`);

interface BuyCatModalProps {
  cat: CatListItem_CatFragment;
}

export const BuyCatModal = ({ cat }: BuyCatModalProps) => {
  const [purchaseCat, { loading }] = useMutation(PurchaseCatMutation, {
    refetchQueries: [GetCoinBalanceQuery],
  });

  const handleConfirm = async () => {
    try {
      await purchaseCat({ variables: { catId: cat.id } });
    } catch (error) {
      toast.error(
        'Failed to buy cat',
        error instanceof Error ? error.message : undefined,
      );
    }
  };

  return (
    <ConfirmModal
      trigger={
        <Button type="button" className="w-full" aria-label={`Buy ${cat.name}`}>
          Buy
        </Button>
      }
      title="Buy Cat"
      description={
        <>
          Buy <span className="font-medium text-foreground">{cat.name}</span>{' '}
          for{' '}
          <span className="font-medium text-foreground">
            {formatNumber(cat.price)}
          </span>{' '}
          coins?
        </>
      }
      confirmLabel="Buy"
      onConfirm={handleConfirm}
      loading={loading}
    />
  );
};
