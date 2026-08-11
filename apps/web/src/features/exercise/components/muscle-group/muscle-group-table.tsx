'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { MuscleGroupsDocument } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';

import type { MuscleGroupsQuery } from '@/lib/graphql/__generated__/graphql';
import type { ColumnDef } from '@tanstack/react-table';

type Row = MuscleGroupsQuery['muscleGroups'][number];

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

export const MuscleGroupTable = () => {
  const { data } = useSuspenseQuery(MuscleGroupsDocument);

  return <DataTable columns={columns} data={data.muscleGroups} />;
};
