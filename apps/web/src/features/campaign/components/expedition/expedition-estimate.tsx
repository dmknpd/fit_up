import { ClockIcon, CoinsIcon } from 'lucide-react';

import type { ExpeditionEstimate_ExpeditionEstimateFragment } from '@/lib/graphql/__generated__/graphql';
import { formatNumber } from '@/lib/utils';
import { formatDuration } from '@/lib/utils/duration';
import { ExpeditionInfoRow } from './expedition-info-row';

interface ExpeditionEstimateProps {
  estimate: ExpeditionEstimate_ExpeditionEstimateFragment;
}

export const ExpeditionEstimate = ({ estimate }: ExpeditionEstimateProps) => (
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
