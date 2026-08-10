'use client';

import { useState } from 'react';
import {
  DateFilter,
  type DateFilterValue,
} from '../../../components/atoms/DateFilter';
import { StatContent } from '../components/stat-content';
import { BodyMetricModal } from '@/features/statistic/components/body-metric/body-metric-modal';
import { PageWrapper } from '@/components/molecules/PageWrapper';

export default function StatisticPage() {
  const [dateFilter, setDateFilter] = useState<DateFilterValue>({});

  return (
    <PageWrapper
      title="Statistic"
      description="Track your body metrics over time"
      actions={
        <>
          <BodyMetricModal />
          <DateFilter value={dateFilter} onChange={setDateFilter} />
        </>
      }
    >
      <StatContent filter={dateFilter} />
    </PageWrapper>
  );
}
