'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { CatForm } from '../form/cat-form';
import type { CatListItem_CatFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateCatModalProps {
  cat: CatListItem_CatFragment;
}

export const UpdateCatModal = ({ cat }: UpdateCatModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={`Edit ${cat.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Cat"
    >
      <CatForm cat={cat} onClose={close} />
    </Modal>
  );
};
