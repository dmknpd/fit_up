'use client';

import { useMutation } from '@apollo/client/react';
import type { ReactElement } from 'react';

import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { ExpeditionModel_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import {
  ActiveExpeditionQuery,
  CancelExpeditionMutation,
} from './expedition.queries';

interface CancelExpeditionModalProps {
  expedition: ExpeditionModel_ExpeditionFragment;
  trigger?: ReactElement;
}

export const CancelExpeditionModal = ({
  expedition,
  trigger,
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
      trigger={trigger}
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
