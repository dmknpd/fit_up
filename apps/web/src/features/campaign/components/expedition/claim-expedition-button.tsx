'use client';

import { useMutation } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { toast } from '@/components/ui/toast';
import { GetCoinBalanceQuery } from '@/features/coin/components/coin-balance/coin-balance.queries';
import type { ExpeditionModel_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import {
  ActiveExpeditionQuery,
  ClaimExpeditionMutation,
} from './expedition.queries';

interface ClaimExpeditionButtonProps {
  expedition: ExpeditionModel_ExpeditionFragment;
}

export const ClaimExpeditionButton = ({
  expedition,
}: ClaimExpeditionButtonProps) => {
  const [claimExpedition, { loading }] = useMutation(ClaimExpeditionMutation, {
    refetchQueries: [ActiveExpeditionQuery, GetCoinBalanceQuery],
    onCompleted: () => toast.success('Expedition reward claimed'),
    onError: (mutationError) =>
      toast.error('Failed to claim reward', mutationError.message),
  });

  return (
    <Button
      className="w-full"
      isLoading={loading}
      onClick={() => claimExpedition({ variables: { id: expedition.id } })}
    >
      Claim reward
    </Button>
  );
};
