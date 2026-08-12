'use client';

import { useQuery } from '@apollo/client/react';

import { ExerciseTypesDocument } from '@/lib/graphql/__generated__/graphql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

interface ExerciseTypeSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const ExerciseTypeSelect = ({
  name,
  registerOptions,
}: ExerciseTypeSelectProps) => {
  const { data, loading } = useQuery(ExerciseTypesDocument);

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
