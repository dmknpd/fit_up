'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/ui/modal';
import { BodyMetricForm } from './body-metric-form';
import { Button } from '@/components/atoms/Button';

export const BodyMetricModal = () => {
  const [open, setOpen] = useState(false);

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
      <BodyMetricForm
        onSuccess={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        showDate
      />
    </Modal>
  );
};
