import { ClockIcon, CoinsIcon } from 'lucide-react';

import { formatNumber } from '@/lib/utils';
import { ExpeditionInfoRow } from './expedition-info-row';

interface ExpeditionStatsProps {
  mode: 'estimate' | 'active';
  time: string;
  reward: number;
  bonusPercent?: number;
}

const BonusLabel = ({ percent }: { percent: number }) => {
  if (percent === 0) return null;

  return (
    <span className="ml-1.5 text-emerald-500">
      ({percent > 0 ? '+' : '-'}
      {Math.abs(percent)}%)
    </span>
  );
};

export const ExpeditionStats = ({
  mode,
  time,
  reward,
  bonusPercent,
}: ExpeditionStatsProps) => (
  <div className="flex flex-col gap-2">
    <ExpeditionInfoRow
      icon={<ClockIcon className="size-3.5" />}
      label={mode === 'active' ? 'Time left' : 'Time'}
      value={
        <>
          {time}
          {bonusPercent !== undefined && <BonusLabel percent={-bonusPercent} />}
        </>
      }
    />
    <ExpeditionInfoRow
      icon={<CoinsIcon className="size-3.5" />}
      label="Reward"
      value={
        <>
          {formatNumber(reward)} coins
          {bonusPercent !== undefined && <BonusLabel percent={bonusPercent} />}
        </>
      }
    />
  </div>
);
