'use client';

import { useEffect } from 'react';
import { PlusIcon } from 'lucide-react';

import { Modal } from '@/components/molecules/Modal';
import { Button } from '@/components/atoms/Button';
import { LocationForm } from '../form/location-form';
import { useLocationEditorStore } from '../location-editor.store';

export const CreateLocationModal = () => {
  const draft = useLocationEditorStore((state) => state.draft);
  const isPicking = useLocationEditorStore((state) => state.isPicking);
  const openCreate = useLocationEditorStore((state) => state.openCreate);
  const startPicking = useLocationEditorStore((state) => state.startPicking);
  const close = useLocationEditorStore((state) => state.close);

  useEffect(() => close, [close]);

  return (
    <Modal
      open={!!draft && !draft.id && !isPicking}
      onOpenChange={(open) => (open ? openCreate() : close())}
      trigger={
        <Button>
          <PlusIcon />
          Add Location
        </Button>
      }
      title="Add Location"
    >
      {draft && !draft.id && (
        <LocationForm
          draft={draft}
          onPickOnMap={startPicking}
          onClose={close}
        />
      )}
    </Modal>
  );
};
