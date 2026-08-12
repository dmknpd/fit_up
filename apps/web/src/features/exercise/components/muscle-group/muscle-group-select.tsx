'use client';

import { useQuery } from '@apollo/client/react';

import { MuscleGroupsDocument } from '@/lib/graphql/__generated__/graphql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

interface MuscleGroupSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const MuscleGroupSelect = ({
  name,
  registerOptions,
}: MuscleGroupSelectProps) => {
  const { data, loading } = useQuery(MuscleGroupsDocument);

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
