'use client';

import { useState } from 'react';
import {
  DateFilter,
  type DateFilterValue,
} from '../../../components/atoms/DateFilter';
import { StatContent } from '../components/stat-content';
import { BodyMetricModal } from '@/features/statistic/components/body-metric/body-metric-modal';

export default function StatisticPage() {
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({});

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Statistic</h1>
          <p className="text-sm text-muted-foreground">
            Track your body metrics over time
          </p>
        </div>
        <div className="flex items-center gap-2">
          <BodyMetricModal />
          <DateFilter value={dateFilter} onChange={setDateFilter} />
        </div>
      </div>

      <StatContent filter={dateFilter} />
    </div>
  );
}
