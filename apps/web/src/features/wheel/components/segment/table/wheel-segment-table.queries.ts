import { graphql } from '@/lib/graphql/__generated__';

export const WheelSegmentTable_WheelSegment = graphql(`
  fragment WheelSegmentTable_WheelSegment on WheelSegment {
    id
    amount
    weight
    orderIndex
    createdAt
  }
`);

export const GetWheelSegmentsQuery = graphql(`
  query WheelSegments {
    wheelSegments {
      ...WheelSegmentTable_WheelSegment
    }
  }
`);
