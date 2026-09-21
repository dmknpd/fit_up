'use client';

import { useQuery } from '@apollo/client/react';
import { graphql } from '@/lib/graphql/__generated__/gql';
import { FormSelect, type SelectOption } from '@/components/atoms/FormSelect';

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
}

export const EquipmentSelect = ({ name }: EquipmentSelectProps) => {
  const { data, loading } = useQuery(GetEquipmentOptionsQuery);

  const items: SelectOption[] = (data?.equipments ?? []).map((e) => ({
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
    />
  );
};
