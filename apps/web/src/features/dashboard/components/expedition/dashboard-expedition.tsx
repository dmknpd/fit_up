'use client';

import Link from 'next/link';
import { ChevronRightIcon } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExpeditionProgress } from '@/features/campaign/components/expedition/expedition-progress';
import { ExpeditionStats } from '@/features/campaign/components/expedition/expedition-stats';
import { selectLocation } from '@/features/campaign/components/location/location-selection.store';
import { useExpeditionProgress } from '@/features/campaign/hooks/use-expedition-progress';
import type { DashboardExpedition_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { formatDuration } from '@/lib/utils/duration';

interface DashboardExpeditionProps {
  expedition: DashboardExpedition_ExpeditionFragment | null;
}

export function DashboardExpedition({ expedition }: DashboardExpeditionProps) {
  return (
    <Link
      href={ROUTES.CAMPAIGN}
      onClick={() => selectLocation(expedition?.locationId ?? null)}
      className="block"
    >
      <Card className={'transition-transform hover:scale-[1.01]'}>
        <CardHeader>
          <CardTitle className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
            Expedition
          </CardTitle>
        </CardHeader>

        {expedition ? (
          <ActiveExpedition expedition={expedition} />
        ) : (
          <NoActiveExpedition />
        )}
      </Card>
    </Link>
  );
}

interface ActiveExpeditionProps {
  expedition: DashboardExpedition_ExpeditionFragment;
}

function ActiveExpedition({ expedition }: ActiveExpeditionProps) {
  const { progress, remainingSeconds, isReady } =
    useExpeditionProgress(expedition);

  return (
    <CardContent className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <span className="truncate text-xl font-bold capitalize sm:text-2xl">
          {expedition.location?.name ?? 'Expedition'}
        </span>
        <Badge variant={isReady ? 'default' : 'secondary'}>
          {isReady ? 'Ready to claim' : 'In progress'}
        </Badge>
      </div>

      <ExpeditionProgress
        progress={progress}
        label={isReady ? 'Completed' : 'In progress'}
      />

      <ExpeditionStats
        mode="active"
        time={isReady ? 'Ready' : formatDuration(remainingSeconds)}
        reward={expedition.reward}
      />

      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>
          {isReady ? 'Tap to claim your reward' : 'Tap to view on the map'}
        </span>
        <ChevronRightIcon className="size-4 shrink-0" />
      </div>
    </CardContent>
  );
}

function NoActiveExpedition() {
  return (
    <CardContent className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4">
        <span className="truncate text-lg font-bold sm:text-xl">
          No active expedition
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>Start one on the campaign map</span>
        <ChevronRightIcon className="size-4 shrink-0" />
      </div>
    </CardContent>
  );
}
