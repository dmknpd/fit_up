'use client';

import { Button } from '@/components/atoms/Button';
import type { ExpeditionModel_ExpeditionFragment } from '@/lib/graphql/__generated__/graphql';
import { formatDuration } from '@/lib/utils/duration';
import { useExpeditionProgress } from '../../hooks/use-expedition-progress';
import { CancelExpeditionModal } from './cancel-expedition-modal';
import { ClaimExpeditionButton } from './claim-expedition-button';
import { ExpeditionProgress } from './expedition-progress';
import { ExpeditionStats } from './expedition-stats';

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
      <ExpeditionProgress
        progress={progress}
        label={isReady ? 'Completed' : 'In progress'}
      />
      <ExpeditionStats
        mode="active"
        time={isReady ? 'Ready' : formatDuration(remainingSeconds)}
        reward={expedition.reward}
      />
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
