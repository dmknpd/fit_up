'use client';

import { gql } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';
import { GetEquipmentOptionsDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetEquipmentOptions {
      equipments {
        id
        name
      }
    }
  `;
}

interface EquipmentSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const EquipmentSelect = ({
  name,
  registerOptions,
}: EquipmentSelectProps) => {
  const { data, loading } = useQuery(GetEquipmentOptionsDocument);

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