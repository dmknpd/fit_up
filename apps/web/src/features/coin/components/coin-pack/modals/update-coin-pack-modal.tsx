'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import type { CoinPackListItem_CoinPackFragment } from '@/lib/graphql/__generated__/graphql';
import { CoinPackForm } from '../form/coin-pack-form';

interface UpdateCoinPackModalProps {
  coinPack: CoinPackListItem_CoinPackFragment;
}

export const UpdateCoinPackModal = ({ coinPack }: UpdateCoinPackModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={`Edit ${coinPack.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Coin Pack"
    >
      <CoinPackForm coinPack={coinPack} onClose={close} />
    </Modal>
  );
};
