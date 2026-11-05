'use client';

import { ClockIcon, CoinsIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { Progress } from '@/components/ui/progress';
import type { ExpeditionModel_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';
import { formatDuration } from '@/lib/utils/duration';
import { useExpeditionProgress } from '../../hooks/use-expedition-progress';
import { CancelExpeditionModal } from './cancel-expedition-modal';
import { ClaimExpeditionButton } from './claim-expedition-button';
import { ExpeditionInfoRow } from './expedition-info-row';

interface ActiveExpeditionSectionProps {
  expedition: ExpeditionModel_ExpeditionFragment;
}

export const ActiveExpeditionSection = ({
  expedition,
}: ActiveExpeditionSectionProps) => {
  const { progress, remainingSeconds, isReady } =
    useExpeditionProgress(expedition);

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
          value={isReady ? 'Ready' : formatDuration(remainingSeconds)}
        />
      </div>
      {isReady ? (
        <ClaimExpeditionButton expedition={expedition} />
      ) : (
        <CancelExpeditionModal
          expedition={expedition}
          trigger={
            <Button variant="destructive" className="w-full">
              Cancel expedition
            </Button>
          }
        />
      )}
    </div>
  );
};
