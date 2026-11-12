'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { formatNumber } from '@/lib/utils';
import type { CoinUserTable_ProfileFragment } from '@/lib/graphql/__generated__/graphql';
import { AdjustUserCoinsForm } from '../form/adjust-user-coins-form';

interface AdjustUserCoinsModalProps {
  user: CoinUserTable_ProfileFragment;
}

export const AdjustUserCoinsModal = ({ user }: AdjustUserCoinsModalProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          variant="secondary"
          size="icon"
          aria-label={`Adjust coins for ${user.username}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Adjust Coins"
      description={
        <>
          <span className="font-medium text-foreground">{user.username}</span>
          {' · current balance '}
          <span className="tabular-nums">{formatNumber(user.balance)}</span>
        </>
      }
    >
      <AdjustUserCoinsForm user={user} onClose={close} />
    </Modal>
  );
};
