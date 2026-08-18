'use client';

import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';
import { GetMuscleGroupOptionsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetMuscleGroupOptions {
      muscleGroups {
        id
        name
      }
    }
  `;
}

interface MuscleGroupSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const MuscleGroupSelect = ({
  name,
  registerOptions,
}: MuscleGroupSelectProps) => {
  const { data, loading } = useQuery(GetMuscleGroupOptionsDocument);

  const items: SelectItem[] = (data?.muscleGroups ?? []).map((g) => ({
    label: g.name,
    value: g.id,
  }));

  return (
    <FormSelect
      name={name}
      label="Muscle Groups"
      items={items}
      placeholder="Select muscle groups"
      multiple
      disabled={loading}
      registerOptions={registerOptions}
    />
  );
};