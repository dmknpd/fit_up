'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { EquipmentForm } from '../form/equipment-form';
import { EquipmentForm_EquipmentFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateEquipmentModalProps {
  trigger?: ReactElement;
  equipment: EquipmentForm_EquipmentFragment;
}

export const UpdateEquipmentModal = ({
  trigger,
  equipment,
}: UpdateEquipmentModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Equipment"
    >
      <EquipmentForm equipment={equipment} onClose={close} />
    </Modal>
  );
};
