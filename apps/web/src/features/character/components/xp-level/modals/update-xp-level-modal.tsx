'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { XpLevelForm } from '../form/xp-level-form';
import type { XpLevelTable_XpLevelFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateXpLevelModalProps {
  xpLevel: XpLevelTable_XpLevelFragment;
}

export const UpdateXpLevelModal = ({ xpLevel }: UpdateXpLevelModalProps) => {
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
          aria-label={`Edit level ${xpLevel.level}`}
        >
          <PencilIcon />
        </Button>
      }
      title={`Edit Level ${xpLevel.level}`}
    >
      <XpLevelForm xpLevel={xpLevel} onClose={close} />
    </Modal>
  );
};
