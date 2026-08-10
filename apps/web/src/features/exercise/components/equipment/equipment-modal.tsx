'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/ui/modal';
import { EquipmentForm } from './equipment-form';
import { Button } from '@/components/atoms/Button';

export const EquipmentModal = () => {
  const [open, setOpen] = useState(false);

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
      <EquipmentForm
        onSuccess={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </Modal>
  );
};
