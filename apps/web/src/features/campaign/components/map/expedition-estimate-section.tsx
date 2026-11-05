'use client';

import { useQuery } from '@apollo/client/react';

import { Skeleton } from '@/components/ui/skeleton';
import type { LocationModel_LocationFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';
import { ExpeditionEstimateQuery } from './expedition.queries';

const MINUTE_SECONDS = 60;

const formatDuration = (totalSeconds: number): string => {
  if (totalSeconds < MINUTE_SECONDS) return `${totalSeconds}s`;

  const minutes = Math.floor(totalSeconds / MINUTE_SECONDS);
  const seconds = totalSeconds % MINUTE_SECONDS;

  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
};

type EstimateRowProps = {
  label: string;
  value: string;
};

const EstimateRow = ({ label, value }: EstimateRowProps) => (
  <div className="flex items-center justify-between gap-4">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium tabular-nums">{value}</span>
  </div>
);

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
      <p className="text-sm text-muted-foreground">
        Requires level {estimate.requiredLevel}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <EstimateRow label="Time" value={formatDuration(estimate.duration)} />
      <EstimateRow
        label="Reward"
        value={`${formatNumber(estimate.reward)} coins`}
      />
    </div>
  );
};
