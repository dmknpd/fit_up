'use client';

import { TrashIcon } from 'lucide-react';
import { useMutation } from '@apollo/client/react';
import { Button } from '@/components/atoms/Button';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { WorkoutPlanListItem_WorkoutPlanFragment } from '@/lib/graphql/__generated__/graphql';
import { graphql } from '@/lib/graphql/__generated__';
import { GetWorkoutPlansQuery } from '../list/workout-plan-list.queries';

const DeleteWorkoutPlanMutation = graphql(`
  mutation DeleteWorkoutPlan($id: String!) {
    deleteWorkoutPlan(id: $id) {
      id
    }
  }
`);

interface DeleteWorkoutPlanModalProps {
  plan: WorkoutPlanListItem_WorkoutPlanFragment;
  onDeleted?: () => void;
}

export const DeleteWorkoutPlanModal = ({
  plan,
  onDeleted,
}: DeleteWorkoutPlanModalProps) => {
  const [deleteWorkoutPlan, { loading }] = useMutation(
    DeleteWorkoutPlanMutation,
    {
      refetchQueries: [GetWorkoutPlansQuery],
      onCompleted: () => {
        toast.success(`Workout plan "${plan.title}" deleted`);
        onDeleted?.();
      },
      onError: () => {
        toast.error('Failed to delete');
      },
    },
  );

  const handleConfirm = async () => {
    await deleteWorkoutPlan({ variables: { id: plan.id } });
  };

  return (
    <ConfirmModal
      trigger={
        <Button
          variant="destructive"
          size="icon"
          aria-label={`Delete ${plan.title}`}
        >
          <TrashIcon />
        </Button>
      }
      title="Delete Workout Plan"
      description={
        <>
          Are you sure you want to delete{' '}
          <span className="font-medium text-foreground">{plan.title}</span>?
        </>
      }
      onConfirm={handleConfirm}
      loading={loading}
      variant="destructive"
    />
  );
};
