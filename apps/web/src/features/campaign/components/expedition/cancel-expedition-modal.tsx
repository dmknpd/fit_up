'use client';

import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { ExpeditionModel_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import {
  ActiveExpeditionQuery,
  CancelExpeditionMutation,
} from './expedition.queries';

interface CancelExpeditionModalProps {
  expedition: ExpeditionModel_ExpeditionFragment;
}

export const CancelExpeditionModal = ({
  expedition,
}: CancelExpeditionModalProps) => {
  const [cancelExpedition, { loading }] = useMutation(
    CancelExpeditionMutation,
    {
      refetchQueries: [ActiveExpeditionQuery],
      onCompleted: () => toast.success('Expedition cancelled'),
      onError: (mutationError) =>
        toast.error('Failed to cancel expedition', mutationError.message),
    },
  );

  const handleConfirm = async () => {
    await cancelExpedition({ variables: { id: expedition.id } });
  };

  return (
    <ConfirmModal
      trigger={
        <Button variant="destructive" className="w-full">
          Cancel expedition
        </Button>
      }
      title="Cancel expedition"
      description="Progress and reward will be lost. Are you sure you want to cancel?"
      confirmLabel="Cancel expedition"
      cancelLabel="Keep going"
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
