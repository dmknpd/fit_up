import { Modal } from '@/components/ui/modal';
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
