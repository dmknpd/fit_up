'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { CatForm } from '../form/cat-form';
import type { CatListItem_CatFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateCatModalProps {
  trigger?: ReactElement;
  cat: CatListItem_CatFragment;
}

export const UpdateCatModal = ({ trigger, cat }: UpdateCatModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Cat"
    >
      <CatForm cat={cat} onClose={close} />
    </Modal>
  );
};
