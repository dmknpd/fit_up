'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { CatForm } from '../form/cat-form';

export const CreateCatModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Cat
        </Button>
      }
      title="Add Cat"
    >
      <CatForm onClose={close} />
    </Modal>
  );
};
