'use client';

import { useEffect, useState } from 'react';
import { ClockIcon, CoinsIcon } from 'lucide-react';

import { Progress } from '@/components/ui/progress';
import type { ExpeditionModel_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';
import { formatDuration } from '@/lib/utils/duration';
import { ExpeditionInfoRow } from './expedition-info-row';

const TICK_MS = 1000;

const toTime = (date: string) => new Date(date).getTime();

type ActiveExpeditionSectionProps = {
  expedition: ExpeditionModel_ExpeditionFragment;
};

export const ActiveExpeditionSection = ({
  expedition,
}: ActiveExpeditionSectionProps) => {
  const startedAt = toTime(expedition.startedAt);
  const readyAt = toTime(expedition.readyAt);

  // Starts from startedAt to keep the server and client markup identical
  const [now, setNow] = useState(startedAt);

  useEffect(() => {
    setNow(Date.now());

    const interval = setInterval(() => setNow(Date.now()), TICK_MS);

    return () => clearInterval(interval);
  }, []);

  const total = Math.max(1, readyAt - startedAt);
  const remainingMs = readyAt - now;
  const progress = Math.min(
    100,
    Math.max(0, ((now - startedAt) / total) * 100),
  );
  const isReady = remainingMs <= 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">In progress</span>
          <span className="text-muted-foreground tabular-nums">
            {Math.floor(progress)}%
          </span>
        </div>
        <Progress value={progress} />
      </div>
      <div className="flex flex-col gap-2">
        <ExpeditionInfoRow
          icon={<CoinsIcon className="size-3.5" />}
          label="Reward"
          value={`${formatNumber(expedition.reward)} coins`}
        />
        <ExpeditionInfoRow
          icon={<ClockIcon className="size-3.5" />}
          label="Time left"
          value={isReady ? 'Ready' : formatDuration(remainingMs / 1000)}
        />
      </div>
    </div>
  );
};
