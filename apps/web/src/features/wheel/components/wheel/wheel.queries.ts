import { graphql } from '@/lib/graphql/__generated__';
import type { SpinWheelMutation as SpinWheelMutationData } from '@/lib/graphql/__generated__/graphql';

export const SpinWheelMutation = graphql(`
  mutation SpinWheel {
    spinWheel {
      remainingTickets
      spin {
        id
        segment {
          id
          amount
        }
      }
    }
  }
`);

export type SpinWheelResult = SpinWheelMutationData['spinWheel'];
