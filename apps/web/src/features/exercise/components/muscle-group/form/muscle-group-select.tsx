'use client';

import { useQuery } from '@apollo/client/react';
import { FormSelect, type SelectOption } from '@/components/atoms/FormSelect';
import { graphql } from '@/lib/graphql/__generated__';

export const GetMuscleGroupOptionsQuery = graphql(`
  query GetMuscleGroupOptions {
    muscleGroups {
      id
      name
    }
  }
`);

interface MuscleGroupSelectProps {
  name: string;
}

export const MuscleGroupSelect = ({ name }: MuscleGroupSelectProps) => {
  const { data, loading } = useQuery(GetMuscleGroupOptionsQuery);

  const items: SelectOption[] = (data?.muscleGroups ?? []).map((g) => ({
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
    />
  );
};
