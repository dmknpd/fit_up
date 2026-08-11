import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { MyBodyMetricsDocument } from '@/lib/graphql/__generated__/graphql';
import { BodyMetricModal } from '../components/body-metric/body-metric-modal';
import {
  StatisticContent,
  StatisticContentSkeleton,
} from '../components/statistic-content';

export default function StatisticPage() {
  return (
    <PageWrapper
      title="Statistic"
      description="Track your body metrics over time"
      actions={<BodyMetricModal />}
    >
      <PreloadQuery query={MyBodyMetricsDocument} variables={{ filter: {} }}>
        <Suspense fallback={<StatisticContentSkeleton />}>
          <StatisticContent />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
