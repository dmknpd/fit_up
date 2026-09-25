'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectOption } from '@/components/atoms/FormSelect';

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
}

export const ExerciseTypeSelect = ({ name }: ExerciseTypeSelectProps) => {
  const { data, loading } = useQuery(GetExerciseTypeOptionsQuery);

  const items: SelectOption[] = (data?.exerciseTypes ?? []).map((t) => ({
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
    />
  );
};
