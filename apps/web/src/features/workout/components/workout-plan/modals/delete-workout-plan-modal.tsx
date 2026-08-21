'use client';

import { useMutation } from '@apollo/client/react';
import { ConfirmModal } from '@/components/molecules/ConfirmModal';
import { toast } from '@/components/ui/toast';
import type { WorkoutPlanListItem_WorkoutPlanFragment } from '@/lib/graphql/__generated__/graphql';
import { DeleteWorkoutPlanMutation } from './delete-workout-plan-modal.queries';
import { GetWorkoutPlansQuery } from '../list/workout-plan-list.queries';

interface DeleteWorkoutPlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  plan: WorkoutPlanListItem_WorkoutPlanFragment;
  onDeleted?: () => void;
}

export const DeleteWorkoutPlanModal = ({
  open,
  onOpenChange,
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
      open={open}
      onOpenChange={onOpenChange}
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
