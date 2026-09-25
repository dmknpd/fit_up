'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectOption } from '@/components/atoms/FormSelect';

const GetWorkoutPlanOptionsQuery = graphql(`
  query GetWorkoutPlanOptions {
    workoutPlanOptions {
      id
      title
    }
  }
`);

interface WorkoutPlanSelectProps {
  name: string;
}

export const WorkoutPlanSelect = ({ name }: WorkoutPlanSelectProps) => {
  const { data, loading } = useQuery(GetWorkoutPlanOptionsQuery);

  const items: SelectOption[] = (data?.workoutPlanOptions ?? []).map(
    (plan) => ({
      label: plan.title,
      value: plan.id,
    }),
  );

  return (
    <FormSelect
      name={name}
      label="Workout plan"
      items={items}
      placeholder="Select workout plan"
      disabled={loading}
    />
  );
};
