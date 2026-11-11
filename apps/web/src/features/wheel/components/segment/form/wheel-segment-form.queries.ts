import { graphql } from '@/lib/graphql/__generated__';

export const WheelSegmentForm_wheelSegment = graphql(`
  fragment WheelSegmentForm_wheelSegment on WheelSegment {
    id
    amount
    weight
    orderIndex
    createdAt
    updatedAt
  }
`);

export const CreateWheelSegmentMutation = graphql(`
  mutation CreateWheelSegment($input: CreateWheelSegmentInput!) {
    createWheelSegment(input: $input) {
      ...WheelSegmentForm_wheelSegment
    }
  }
`);
