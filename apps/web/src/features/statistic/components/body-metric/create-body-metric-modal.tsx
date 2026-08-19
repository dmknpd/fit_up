'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { BodyMetricForm } from './body-metric-form';
import { Button } from '@/components/atoms/Button';

export const CreateBodyMetricModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Log Weight
        </Button>
      }
      title="Log Weight"
    >
      <BodyMetricForm onClose={close} showDate />
    </Modal>
  );
};
