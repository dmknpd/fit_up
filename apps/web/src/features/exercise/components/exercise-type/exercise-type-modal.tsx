import { Modal } from '@/components/molecules/Modal';
import { ExerciseTypeForm } from './exercise-type-form';

interface ExerciseTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ExerciseTypeModal = ({
  open,
  onOpenChange,
}: ExerciseTypeModalProps) => {
  const close = () => onOpenChange(false);

  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Add Exercise Type">
      <ExerciseTypeForm onClose={close} />
    </Modal>
  );
};
