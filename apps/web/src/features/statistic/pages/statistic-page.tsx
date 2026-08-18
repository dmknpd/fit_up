import { Suspense } from 'react';
import { gql } from '@apollo/client';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { CreateBodyMetricModal } from '../components/body-metric/create-body-metric-modal';
import {
  StatisticContent,
  StatisticContentSkeleton,
} from '../components/statistic-content';
import { GetMyBodyMetricsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetMyBodyMetrics($filter: BodyMetricFilter) {
      myBodyMetrics(filter: $filter) {
        ...StatisticContent_bodyMetricData
      }
    }
  `;
}

export default function StatisticPage() {
  return (
    <PageWrapper
      title="Statistic"
      description="Track your body metrics over time"
      actions={<CreateBodyMetricModal />}
    >
      <PreloadQuery query={GetMyBodyMetricsDocument} variables={{ filter: {} }}>
        <Suspense fallback={<StatisticContentSkeleton />}>
          <StatisticContent />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
