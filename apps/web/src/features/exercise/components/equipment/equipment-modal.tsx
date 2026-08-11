import { Modal } from '@/components/molecules/Modal';
import { EquipmentForm } from './equipment-form';

interface EquipmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EquipmentModal = ({ open, onOpenChange }: EquipmentModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Add Equipment">
      <EquipmentForm onClose={close} />
    </Modal>
  );
};
