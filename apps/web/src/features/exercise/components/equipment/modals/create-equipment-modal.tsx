'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { EquipmentForm } from '../form/equipment-form';
import { Button } from '@/components/atoms/Button';

export const CreateEquipmentModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Equipment
        </Button>
      }
      title="Add Equipment"
    >
      <EquipmentForm onClose={close} />
    </Modal>
  );
};
