'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import { graphql } from '@/lib/graphql/__generated__';
import type { QuestTable_QuestFragment } from '@/lib/graphql/__generated__/graphql';

const DeleteQuestMutation = graphql(`
  mutation DeleteQuest($id: String!) {
    deleteQuest(id: $id) {
      id
    }
  }
`);

interface DeleteQuestModalProps {
  trigger?: ReactElement;
  quest: QuestTable_QuestFragment;
}

export const DeleteQuestModal = ({ trigger, quest }: DeleteQuestModalProps) => {
  const [deleteQuest, { loading }] = useMutation(DeleteQuestMutation, {
    update(cache) {
      removeFromCache(cache, 'quests', quest.id);
    },
    onCompleted: () => {
      toast.success(`Quest "${quest.title}" deleted`);
    },
    onError: (error) => {
      toast.error('Failed to delete quest', error.message);
    },
  });

  const handleConfirm = async () => {
    await deleteQuest({ variables: { id: quest.id } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Delete Quest"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{quest.title}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
