'use client';

import type { ReactElement } from 'react';
import { useMutation } from '@apollo/client/react';

import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import { removeFromCache } from '@/lib/apollo/cache';
import { graphql } from '@/lib/graphql/__generated__';
import type { WheelSegmentForm_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';

const DeleteWheelSegmentMutation = graphql(`
  mutation DeleteWheelSegment($id: String!) {
    deleteWheelSegment(id: $id) {
      id
    }
  }
`);

interface DeleteWheelSegmentModalProps {
  trigger?: ReactElement;
  segment: WheelSegmentForm_WheelSegmentFragment;
}

export const DeleteWheelSegmentModal = ({
  trigger,
  segment,
}: DeleteWheelSegmentModalProps) => {
  const [deleteWheelSegment, { loading }] = useMutation(
    DeleteWheelSegmentMutation,
    {
      update(cache) {
        removeFromCache(cache, 'wheelSegments', segment.id);
      },
      onCompleted: () => {
        toast.success('Segment deleted');
      },
      onError: () => {
        toast.error('Failed to delete segment');
      },
    },
  );

  const handleConfirm = async () => {
    await deleteWheelSegment({ variables: { id: segment.id } });
  };

  return (
    <ConfirmModal
      trigger={trigger}
      title="Delete Segment"
      description={
        <>
          Are you sure you want to delete the segment with amount{' '}
          <span className="font-bold">{segment.amount}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
