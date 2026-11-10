'use client';

import { useMutation, useQuery } from '@apollo/client/react';

import { Button } from '@/components/atoms/Button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDuration } from '@/lib/utils/duration';
import {
  ActiveExpeditionQuery,
  ExpeditionEstimateQuery,
  StartExpeditionMutation,
} from './expedition.queries';
import { ExpeditionStats } from './expedition-stats';

interface ExpeditionStartSectionProps {
  location: LocationModel_LocationFragment;
  hasActiveExpedition: boolean;
}

export const ExpeditionStartSection = ({
  location,
  hasActiveExpedition,
}: ExpeditionStartSectionProps) => {
  const [startExpedition, { loading: isStarting }] = useMutation(
    StartExpeditionMutation,
    {
      refetchQueries: [ActiveExpeditionQuery, ExpeditionEstimateQuery],
      onCompleted: () => toast.success('Expedition started'),
      onError: (mutationError) =>
        toast.error('Failed to start expedition', mutationError.message),
    },
  );

  const { data, loading, error } = useQuery(ExpeditionEstimateQuery, {
    variables: { locationId: location.id },
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    );
  }

  if (error || !data?.expeditionEstimate) {
    return (
      <p className="text-sm text-muted-foreground">Estimate unavailable</p>
    );
  }

  const estimate = data.expeditionEstimate;
  const isLocked = estimate.playerLevel < estimate.requiredLevel;

  return (
    <div className="flex flex-col gap-3">
      <ExpeditionStats
        mode="estimate"
        time={formatDuration(estimate.duration)}
        reward={estimate.reward}
        bonusPercent={estimate.bonusPercent}
      />
      {!hasActiveExpedition && (
        <Button
          className="w-full"
          isLoading={isStarting}
          disabled={isLocked}
          onClick={() =>
            startExpedition({ variables: { locationId: location.id } })
          }
        >
          {isLocked
            ? `Requires level ${estimate.requiredLevel}`
            : 'Start expedition'}
        </Button>
      )}
    </div>
  );
};
