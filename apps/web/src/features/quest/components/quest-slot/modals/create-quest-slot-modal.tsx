'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { QuestSlotForm } from '../form/quest-slot-form';

export const CreateQuestSlotModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Slot
        </Button>
      }
      title="Add Quest Slot"
    >
      <QuestSlotForm onClose={close} />
    </Modal>
  );
};
