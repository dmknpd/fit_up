'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { XpLevelTable_XpLevelFragment } from '@/lib/graphql/__generated__/graphql';
import { GetXpLevelsQuery } from '../table/xp-level-table.queries';
import { graphql } from '@/lib/graphql/__generated__';

const DeleteLastXpLevelMutation = graphql(`
  mutation DeleteLastXpLevel {
    deleteLastXpLevel {
      level
      xpRequired
    }
  }
`);

interface DeleteXpLevelModalProps {
  xpLevel: XpLevelTable_XpLevelFragment;
}

export const DeleteXpLevelModal = ({ xpLevel }: DeleteXpLevelModalProps) => {
  const [deleteLastXpLevel, { loading }] = useMutation(
    DeleteLastXpLevelMutation,
    {
      refetchQueries: [GetXpLevelsQuery],
      onCompleted: () => {
        toast.success(`Level ${xpLevel.level} deleted`);
      },
      onError: (error) => {
        toast.error('Failed to delete level', error.message);
      },
    },
  );

  const handleConfirm = async () => {
    await deleteLastXpLevel();
  };

  return (
    <ConfirmModal
      trigger={
        <Button
          variant="destructive"
          size="icon"
          aria-label={`Delete level ${xpLevel.level}`}
        >
          <TrashIcon />
        </Button>
      }
      title="Delete Level"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">
            level {xpLevel.level}
          </span>
          ?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
