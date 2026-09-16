'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { XpLevelForm } from '../form/xp-level-form';

export const CreateXpLevelModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Level
        </Button>
      }
      title="Add Level"
    >
      <XpLevelForm onClose={close} />
    </Modal>
  );
};
