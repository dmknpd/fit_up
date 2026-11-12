'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { EquipmentForm } from '../form/equipment-form';
import { EquipmentForm_EquipmentFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateEquipmentModalProps {
  equipment: EquipmentForm_EquipmentFragment;
}

export const UpdateEquipmentModal = ({
  equipment,
}: UpdateEquipmentModalProps) => {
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
          aria-label={`Edit ${equipment.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Equipment"
    >
      <EquipmentForm equipment={equipment} onClose={close} />
    </Modal>
  );
};
