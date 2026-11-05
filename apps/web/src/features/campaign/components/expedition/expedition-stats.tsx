import { ClockIcon, CoinsIcon } from 'lucide-react';

import { formatNumber } from '@/lib/utils';
import { ExpeditionInfoRow } from './expedition-info-row';

interface ExpeditionStatsProps {
  mode: 'estimate' | 'active';
  time: string;
  reward: number;
}

export const ExpeditionStats = ({
  mode,
  time,
  reward,
}: ExpeditionStatsProps) => (
  <div className="flex flex-col gap-2">
    <ExpeditionInfoRow
      icon={<ClockIcon className="size-3.5" />}
      label={mode === 'active' ? 'Time left' : 'Time'}
      value={time}
    />
    <ExpeditionInfoRow
      icon={<CoinsIcon className="size-3.5" />}
      label="Reward"
      value={`${formatNumber(reward)} coins`}
    />
  </div>
);
