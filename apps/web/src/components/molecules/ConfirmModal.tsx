'use client';

import { useState, type ReactElement, type ReactNode } from 'react';
import { Button } from '@/components/atoms/Button';
import { Modal } from './Modal';

interface ConfirmModalProps {
  trigger?: ReactElement;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
  variant?: 'destructive' | 'default';
  className?: string;
}

export const ConfirmModal = ({
  trigger,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  loading = false,
  variant = 'default',
  className,
}: ConfirmModalProps) => {
  const [open, setOpen] = useState(false);

  const handleConfirm = async () => {
    await onConfirm();
    setOpen(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title={title}
      description={description}
      className={className}
    >
      <div className="flex gap-2">
        <Button
          variant="secondary"
          onClick={() => setOpen(false)}
          disabled={loading}
          className="flex-1"
        >
          {cancelLabel}
        </Button>
        <Button
          variant={variant}
          onClick={handleConfirm}
          isLoading={loading}
          className="flex-1"
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};
