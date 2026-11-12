'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import type { WheelSegmentForm_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';
import { WheelSegmentForm } from '../form/wheel-segment-form';

interface UpdateWheelSegmentModalProps {
  segment: WheelSegmentForm_WheelSegmentFragment;
}

export const UpdateWheelSegmentModal = ({
  segment,
}: UpdateWheelSegmentModalProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button
          variant="secondary"
          size="icon"
          aria-label={`Edit segment ${segment.orderIndex}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Segment"
    >
      <WheelSegmentForm segment={segment} onClose={close} />
    </Modal>
  );
};
