'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

const GetExerciseOptionsQuery = graphql(`
  query GetExerciseOptions {
    exerciseOptions {
      id
      name
    }
  }
`);

interface ExerciseSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const ExerciseSelect = ({
  name,
  registerOptions,
}: ExerciseSelectProps) => {
  const { data, loading } = useQuery(GetExerciseOptionsQuery);

  const items: SelectItem[] = (data?.exerciseOptions ?? []).map((e) => ({
    label: e.name,
    value: e.id,
  }));

  return (
    <FormSelect
      name={name}
      label="Exercise"
      items={items}
      placeholder="Select exercise"
      disabled={loading}
      registerOptions={registerOptions}
    />
  );
};
