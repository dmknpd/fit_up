'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { AccessoryForm } from '../form/accessory-form';

export const CreateAccessoryModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Accessory
        </Button>
      }
      title="Add Accessory"
    >
      <AccessoryForm onClose={close} />
    </Modal>
  );
};
