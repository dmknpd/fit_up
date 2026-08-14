'use client';

import { Modal } from '@/components/molecules/Modal';
import { EquipmentForm } from './equipment-form';
import type { EquipmentFieldsFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateEquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  equipment: EquipmentFieldsFragment;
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
