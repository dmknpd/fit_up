'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { WheelSegmentForm } from '../form/wheel-segment-form';

export const CreateWheelSegmentModal = () => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button>
          <PlusIcon />
          Add Segment
        </Button>
      }
      title="Add Segment"
    >
      <WheelSegmentForm onClose={close} />
    </Modal>
  );
};
