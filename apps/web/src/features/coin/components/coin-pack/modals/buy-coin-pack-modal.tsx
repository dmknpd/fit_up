'use client';

import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { graphql } from '@/lib/graphql/__generated__';
import type { CoinPackListItem_CoinPackFragment } from '@/lib/graphql/__generated__/graphql';

const CreateCoinPackPaymentMutation = graphql(`
  mutation CreateCoinPackPayment($input: CreateCoinPackPaymentInput!) {
    createCoinPackPayment(input: $input) {
      paymentId
      checkoutUrl
    }
  }
`);

interface BuyCoinPackModalProps {
  coinPack: CoinPackListItem_CoinPackFragment;
}

export const BuyCoinPackModal = ({ coinPack }: BuyCoinPackModalProps) => {
  const [createCoinPackPayment, { loading }] = useMutation(
    CreateCoinPackPaymentMutation,
  );

  const handleConfirm = async () => {
    try {
      const { data } = await createCoinPackPayment({
        variables: { input: { coinPackId: coinPack.id } },
      });

      const checkoutUrl = data?.createCoinPackPayment.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error('Checkout url is missing');
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      toast.error(
        'Failed to start checkout',
        error instanceof Error ? error.message : undefined,
      );
    }
  };

  return (
    <ConfirmModal
      trigger={
        <Button
          type="button"
          className="w-full"
          aria-label={`Buy ${coinPack.name}`}
        >
          Buy
        </Button>
      }
      title="Buy Coin Pack"
      description={
        <>
          Buy{' '}
          <span className="font-medium text-foreground">{coinPack.name}</span>{' '}
          and get{' '}
          <span className="font-medium text-foreground">{coinPack.coins}</span>{' '}
          coins for{' '}
          <span className="font-medium text-foreground">
            {coinPack.price} {coinPack.currency}
          </span>
          ? You will be redirected to the payment page.
        </>
      }
      confirmLabel="Proceed to payment"
      onConfirm={handleConfirm}
      loading={loading}
    />
  );
};
