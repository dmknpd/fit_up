'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { EquipmentsDocument } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';

import type { EquipmentsQuery } from '@/lib/graphql/__generated__/graphql';
import type { ColumnDef } from '@tanstack/react-table';

type Row = EquipmentsQuery['equipments'][number];

const columns: ColumnDef<DataTableFeatures, Row>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'createdAt',
    header: 'Created',
    cell: (info) => formatDate(info.getValue<string>()),
  },
];

export const EquipmentTable = () => {
  const { data } = useSuspenseQuery(EquipmentsDocument);

  return <DataTable columns={columns} data={data.equipments} />;
};
