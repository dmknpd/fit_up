'use client';

import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';
import { GetExerciseTypeOptionsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetExerciseTypeOptions {
      exerciseTypes {
        id
        name
      }
    }
  `;
}

interface ExerciseTypeSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const ExerciseTypeSelect = ({
  name,
  registerOptions,
}: ExerciseTypeSelectProps) => {
  const { data, loading } = useQuery(GetExerciseTypeOptionsDocument);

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