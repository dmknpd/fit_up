'use client';

import type { ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteQuestMutation = graphql(`
  mutation DeleteQuest($id: String!) {
    deleteQuest(id: $id) {
      id
    }
  }
`);

interface DeleteQuestModalProps {
  trigger?: ReactElement;
  quest: { id: string; title: string };
  redirectTo?: string;
}

export const DeleteQuestModal = ({
  trigger,
  quest,
  redirectTo,
}: DeleteQuestModalProps) => {
  const router = useRouter();

  const [deleteQuest, { loading }] = useMutation(DeleteQuestMutation, {
    update(cache) {
      removeFromCache(cache, 'quests', quest.id);
    },
    onCompleted: () => {
      toast.success(`Quest "${quest.title}" deleted`);

      if (redirectTo) {
        router.push(redirectTo);
      }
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
