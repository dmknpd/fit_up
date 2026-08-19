'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

const GetEquipmentOptionsQuery = graphql(`
  query GetEquipmentOptions {
    equipments {
      id
      name
    }
  }
`);

interface EquipmentSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const EquipmentSelect = ({
  name,
  registerOptions,
}: EquipmentSelectProps) => {
  const { data, loading } = useQuery(GetEquipmentOptionsQuery);

  const items: SelectItem[] = (data?.equipments ?? []).map((e) => ({
    label: e.name,
    value: e.id,
  }));

  return (
    <FormSelect
      name={name}
      label="Equipment"
      items={items}
      placeholder="Select equipment"
      disabled={loading}
      registerOptions={registerOptions}
    />
  );
};
