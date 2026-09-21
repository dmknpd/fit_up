'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import { graphql } from '@/lib/graphql/__generated__';
import type { QuestSlotTable_QuestSlotFragment } from '@/lib/graphql/__generated__/graphql';

const DeleteQuestSlotMutation = graphql(`
  mutation DeleteQuestSlot($id: String!) {
    deleteQuestSlot(id: $id) {
      id
    }
  }
`);

interface DeleteQuestSlotModalProps {
  trigger?: ReactElement;
  questSlot: QuestSlotTable_QuestSlotFragment;
}

export const DeleteQuestSlotModal = ({
  trigger,
  questSlot,
}: DeleteQuestSlotModalProps) => {
  const [deleteQuestSlot, { loading }] = useMutation(DeleteQuestSlotMutation, {
    update(cache) {
      removeFromCache(cache, 'questSlots', questSlot.id);
    },
    onCompleted: () => {
      toast.success(`Quest slot "${questSlot.type}" deleted`);
    },
    onError: (error) => {
      toast.error('Failed to delete quest slot', error.message);
    },
  });

  const handleConfirm = async () => {
    await deleteQuestSlot({ variables: { id: questSlot.id } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Delete Quest Slot"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{questSlot.type}</span>{' '}
          quest slot?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
