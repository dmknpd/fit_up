'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { LocationForm } from '../form/location-form';

export const CreateLocationModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Location
        </Button>
      }
      title="Add Location"
    >
      <LocationForm onClose={close} />
    </Modal>
  );
};
