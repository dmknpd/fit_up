'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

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
  registerOptions?: RegisterOptions;
}

export const WorkoutPlanSelect = ({
  name,
  registerOptions,
}: WorkoutPlanSelectProps) => {
  const { data, loading } = useQuery(GetWorkoutPlanOptionsQuery);

  const items: SelectItem[] = (data?.workoutPlanOptions ?? []).map((plan) => ({
    label: plan.title,
    value: plan.id,
  }));

  return (
    <FormSelect
      name={name}
      label="Workout plan"
      items={items}
      placeholder="Select workout plan"
      disabled={loading}
      registerOptions={registerOptions}
    />
  );
};
