'use client';

import { Modal } from '@/components/molecules/Modal';
import { EquipmentForm } from '../form/equipment-form';
import { EquipmentForm_EquipmentFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateEquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: EquipmentForm_EquipmentFragment;
}

export const UpdateEquipmentModal = ({
  open,
  onOpenChange,
  equipment,
}: UpdateEquipmentModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Edit Equipment">
      <EquipmentForm equipment={equipment} onClose={close} />
    </Modal>
  );
};
