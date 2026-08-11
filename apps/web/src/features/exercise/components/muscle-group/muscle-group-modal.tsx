import { Modal } from '@/components/molecules/Modal';
import { MuscleGroupForm } from './muscle-group-form';

interface MuscleGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const MuscleGroupModal = ({
  open,
  onOpenChange,
}: MuscleGroupModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Add Muscle Group">
      <MuscleGroupForm onClose={close} />
    </Modal>
  );
};
