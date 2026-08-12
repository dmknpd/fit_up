'use client';

import { useQuery } from '@apollo/client/react';

import { EquipmentsDocument } from '@/lib/graphql/__generated__/graphql';
import { FormSelect, type SelectItem } from '@/components/atoms/FormSelect';
import type { RegisterOptions } from 'react-hook-form';

interface EquipmentSelectProps {
  name: string;
  registerOptions?: RegisterOptions;
}

export const EquipmentSelect = ({
  name,
  registerOptions,
}: EquipmentSelectProps) => {
  const { data, loading } = useQuery(EquipmentsDocument);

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
