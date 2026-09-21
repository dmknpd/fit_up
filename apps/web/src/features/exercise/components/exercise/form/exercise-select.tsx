'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectOption } from '@/components/atoms/FormSelect';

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
  excludeIds?: string[];
}

export const ExerciseSelect = ({ name, excludeIds }: ExerciseSelectProps) => {
  const { data, loading } = useQuery(GetExerciseOptionsQuery);

  const items: SelectOption[] = (data?.exerciseOptions ?? [])
    .filter((e) => !excludeIds?.includes(e.id))
    .map((e) => ({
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
    />
  );
};
