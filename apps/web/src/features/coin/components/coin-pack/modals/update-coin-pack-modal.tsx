'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import type { CoinPackListItem_CoinPackFragment } from '@/lib/graphql/__generated__/graphql';
import { CoinPackForm } from '../form/coin-pack-form';

interface UpdateCoinPackModalProps {
  trigger?: ReactElement;
  coinPack: CoinPackListItem_CoinPackFragment;
}

export const UpdateCoinPackModal = ({
  trigger,
  coinPack,
}: UpdateCoinPackModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Coin Pack"
    >
      <CoinPackForm coinPack={coinPack} onClose={close} />
    </Modal>
  );
};
