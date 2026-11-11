'use client';

import { PencilIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Modal } from '@/components/molecules/Modal';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { LocationForm } from '../form/location-form';
import { useLocationEditorStore } from '../location-editor.store';

interface UpdateLocationModalProps {
  location: LocationModel_LocationFragment;
}

export const UpdateLocationModal = ({ location }: UpdateLocationModalProps) => {
  const draft = useLocationEditorStore((state) => state.draft);
  const isPicking = useLocationEditorStore((state) => state.isPicking);
  const openEdit = useLocationEditorStore((state) => state.openEdit);
  const startPicking = useLocationEditorStore((state) => state.startPicking);
  const close = useLocationEditorStore((state) => state.close);

  return (
    <Modal
      open={draft?.id === location.id && !isPicking}
      onOpenChange={(open) => (open ? openEdit(location) : close())}
      trigger={
        <Button
          variant="secondary"
          size="icon"
          aria-label={`Edit ${location.name}`}
        >
          <PencilIcon />
        </Button>
      }
      title="Edit Location"
    >
      {draft?.id === location.id && (
        <LocationForm
          draft={draft}
          onPickOnMap={startPicking}
          onClose={close}
        />
      )}
    </Modal>
  );
};
