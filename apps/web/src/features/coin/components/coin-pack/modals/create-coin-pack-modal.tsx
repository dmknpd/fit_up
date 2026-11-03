'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { CoinPackForm } from '../form/coin-pack-form';

export const CreateCoinPackModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Coin Pack
        </Button>
      }
      title="Add Coin Pack"
    >
      <CoinPackForm onClose={close} />
    </Modal>
  );
};
