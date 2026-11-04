'use client';

import { useState, type ReactElement } from 'react';

import { Modal } from '@/components/molecules/Modal';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { LocationForm } from '../form/location-form';

interface UpdateLocationModalProps {
  trigger?: ReactElement;
  location: LocationModel_LocationFragment;
}

export const UpdateLocationModal = ({
  trigger,
  location,
}: UpdateLocationModalProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <Modal
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      title="Edit Location"
    >
      <LocationForm location={location} onClose={close} />
    </Modal>
  );
};
