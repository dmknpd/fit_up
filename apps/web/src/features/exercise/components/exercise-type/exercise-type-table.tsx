'use client';

import { useQuery } from '@apollo/client/react';

import { ExerciseTypesDocument } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';
import {
  DataTable,
  DataTableSkeleton,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { ErrorBanner } from '@/components/atoms/ErrorBanner';

import type { ExerciseTypesQuery } from '@/lib/graphql/__generated__/graphql';
import type { ColumnDef } from '@tanstack/react-table';

type Row = ExerciseTypesQuery['exerciseTypes'][number];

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

export const ExerciseTypeTable = () => {
  const { data, loading, error } = useQuery(ExerciseTypesDocument);

  if (loading) return <DataTableSkeleton />;
  if (error) return <ErrorBanner message="Failed to load." />;

  return <DataTable columns={columns} data={data?.exerciseTypes ?? []} />;
};
