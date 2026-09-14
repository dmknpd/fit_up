'use client';

import { useState, type ReactElement } from 'react';
import { Modal } from '@/components/molecules/Modal';
import { AccessoryForm } from '../form/accessory-form';
import type { AccessoryListItem_AccessoryFragment } from '@/lib/graphql/__generated__/graphql';

interface UpdateAccessoryModalProps {
  trigger?: ReactElement;
  accessory: AccessoryListItem_AccessoryFragment;
}

export const UpdateAccessoryModal = ({
  trigger,
  accessory,
}: UpdateAccessoryModalProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Accessory"
    >
      <AccessoryForm accessory={accessory} onClose={close} />
    </Modal>
  );
};
