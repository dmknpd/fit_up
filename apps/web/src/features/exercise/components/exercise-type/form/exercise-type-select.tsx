'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

const GetExerciseTypeOptionsQuery = graphql(`
  query GetExerciseTypeOptions {
    exerciseTypes {
      id
      name
    }
  }
`);

interface ExerciseTypeSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const ExerciseTypeSelect = ({
  name,
  registerOptions,
}: ExerciseTypeSelectProps) => {
  const { data, loading } = useQuery(GetExerciseTypeOptionsQuery);

  const items: SelectItem[] = (data?.exerciseTypes ?? []).map((t) => ({
    label: t.name,
    value: t.id,
  }));

  return (
    <FormSelect
      name={name}
      label="Exercise Type"
      items={items}
      placeholder="Select type"
      disabled={loading}
      registerOptions={registerOptions}
    />
  );
};
