'use client';

import { useQuery } from '@apollo/client/react';
import { ClockIcon, CoinsIcon, LockIcon } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';
import { formatDuration } from '@/lib/utils/duration';
import { ExpeditionInfoRow } from './expedition-info-row';
import { ExpeditionEstimateQuery } from './expedition.queries';

type ExpeditionEstimateSectionProps = {
  location: LocationModel_LocationFragment;
};

export const ExpeditionEstimateSection = ({
  location,
}: ExpeditionEstimateSectionProps) => {
  const { data, loading, error } = useQuery(ExpeditionEstimateQuery, {
    variables: { locationId: location.id },
  });

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
      </div>
    );
  }

  if (error || !data?.expeditionEstimate) {
    return (
      <p className="text-sm text-muted-foreground">Estimate unavailable</p>
    );
  }

  const estimate = data.expeditionEstimate;

  if (estimate.playerLevel < estimate.requiredLevel) {
    return (
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <LockIcon className="size-3.5" />
        Requires level {estimate.requiredLevel}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <ExpeditionInfoRow
        icon={<CoinsIcon className="size-3.5" />}
        label="Reward"
        value={`${formatNumber(estimate.reward)} coins`}
      />
      <ExpeditionInfoRow
        icon={<ClockIcon className="size-3.5" />}
        label="Time"
        value={formatDuration(estimate.duration)}
      />
    </div>
  );
};
