'use client';

import { useMutation } from '@apollo/client/react';
import type { ReactElement } from 'react';

import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { GetCoinBalanceQuery } from '@/features/coin/components/coin-balance/coin-balance.queries';
import { graphql } from '@/lib/graphql/__generated__';
import type { AccessoryListItem_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';

const PurchaseAccessoryMutation = graphql(`
  mutation PurchaseAccessory($accessoryId: ID!) {
    purchaseAccessory(accessoryId: $accessoryId) {
      balance
      accessory {
        id
        isOwned
      }
    }
  }
`);

interface BuyAccessoryModalProps {
  trigger?: ReactElement;
  accessory: AccessoryListItem_AccessoryFragment;
}

export const BuyAccessoryModal = ({
  trigger,
  accessory,
}: BuyAccessoryModalProps) => {
  const [purchaseAccessory, { loading }] = useMutation(
    PurchaseAccessoryMutation,
    { refetchQueries: [GetCoinBalanceQuery] },
  );

  const handleConfirm = async () => {
    try {
      await purchaseAccessory({ variables: { accessoryId: accessory.id } });
    } catch (error) {
      toast.error(
        'Failed to buy accessory',
        error instanceof Error ? error.message : undefined,
      );
    }
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Buy Accessory"
      description={
        <>
          Buy{' '}
          <span className="font-medium text-foreground">{accessory.name}</span>{' '}
          for{' '}
          <span className="font-medium text-foreground">
            {formatNumber(accessory.price)}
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
