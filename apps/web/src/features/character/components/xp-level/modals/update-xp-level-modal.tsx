'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { XpLevelForm } from '../form/xp-level-form';
import type { XpLevelTable_XpLevelFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateXpLevelModalProps {
  trigger?: ReactElement;
  xpLevel: XpLevelTable_XpLevelFragment;
}

export const UpdateXpLevelModal = ({
  trigger,
  xpLevel,
}: UpdateXpLevelModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title={`Edit Level ${xpLevel.level}`}
    >
      <XpLevelForm xpLevel={xpLevel} onClose={close} />
    </Modal>
  );
};
