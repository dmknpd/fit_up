'use client';

import { useState, type ReactElement } from 'react';

import { Modal } from '@/components/molecules/Modal';
import { formatNumber } from '@/lib/utils';
import type { CoinUserTable_ProfileFragment } from '@/lib/graphql/__generated__/graphql';
import { AdjustUserCoinsForm } from '../form/adjust-user-coins-form';

interface AdjustUserCoinsModalProps {
  user: CoinUserTable_ProfileFragment;
  trigger: ReactElement;
}

export const AdjustUserCoinsModal = ({
  user,
  trigger,
}: AdjustUserCoinsModalProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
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
