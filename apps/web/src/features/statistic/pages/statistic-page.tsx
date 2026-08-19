import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { CreateBodyMetricModal } from '../components/body-metric/create-body-metric-modal';
import {
  StatisticContent,
  StatisticContentSkeleton,
} from '../components/content/statistic-content';
import { GetMyBodyMetricsQuery } from '../components/content/statistic-content.queries';

export default function StatisticPage() {
  return (
    <PageWrapper
      title="Statistic"
      description="Track your body metrics over time"
      actions={<CreateBodyMetricModal />}
    >
      <PreloadQuery query={GetMyBodyMetricsQuery} variables={{ filter: {} }}>
        <Suspense fallback={<StatisticContentSkeleton />}>
          <StatisticContent />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
