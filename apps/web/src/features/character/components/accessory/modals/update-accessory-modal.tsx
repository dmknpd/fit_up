'use client';

import { useState } from 'react';
import { PencilIcon } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import { AccessoryForm } from '../form/accessory-form';
import type { AccessoryListItem_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateAccessoryModalProps {
  accessory: AccessoryListItem_AccessoryFragment;
}

export const UpdateAccessoryModal = ({
  accessory,
}: UpdateAccessoryModalProps) => {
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
          aria-label={`Edit ${accessory.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Accessory"
    >
      <AccessoryForm accessory={accessory} onClose={close} />
    </Modal>
  );
};
