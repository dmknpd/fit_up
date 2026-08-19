import { graphql } from '@/lib/graphql/__generated__';

export const StatisticContent_BodyMetricData = graphql(`
  fragment StatisticContent_BodyMetricData on BodyMetricData {
    id
    weightKg
    bmi
    bodyFatPercent
    createdAt
  }
`);

export const GetMyBodyMetricsQuery = graphql(`
  query GetMyBodyMetrics($filter: BodyMetricFilter) {
    myBodyMetrics(filter: $filter) {
      ...StatisticContent_BodyMetricData
    }
  }
`);
