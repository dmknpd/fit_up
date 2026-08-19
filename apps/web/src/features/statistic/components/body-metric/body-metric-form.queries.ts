import { graphql } from '@/lib/graphql/__generated__';

export const CreateBodyMetricMutation = graphql(`
  mutation CreateBodyMetric($input: CreateBodyMetricInput!) {
    createBodyMetric(input: $input) {
      id
      weightKg
      createdAt
    }
  }
`);
