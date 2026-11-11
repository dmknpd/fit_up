'use client';

import { useState, type ReactElement } from 'react';

import { Modal } from '@/components/molecules/Modal';
import type { WheelSegmentForm_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';
import { WheelSegmentForm } from '../form/wheel-segment-form';

interface UpdateWheelSegmentModalProps {
  trigger?: ReactElement;
  segment: WheelSegmentForm_WheelSegmentFragment;
}

export const UpdateWheelSegmentModal = ({
  trigger,
  segment,
}: UpdateWheelSegmentModalProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Segment"
    >
      <WheelSegmentForm segment={segment} onClose={close} />
    </Modal>
  );
};
