'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { formatDate, formatNumber, formatPercent } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';

import type { ColumnDef } from '@tanstack/react-table';
import type { WheelSegmentTable_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';
import { GetWheelSegmentsQuery } from './wheel-segment-table.queries';

export const WheelSegmentTable = () => {
  const { data } = useSuspenseQuery(GetWheelSegmentsQuery);

  const totalWeight = data.wheelSegments.reduce(
    (sum, segment) => sum + segment.weight,
    0,
  );

  const columns: ColumnDef<
    DataTableFeatures,
    WheelSegmentTable_WheelSegmentFragment
  >[] = [
    {
      accessorKey: 'orderIndex',
      header: 'Order',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: (info) => formatNumber(info.getValue<number>()),
    },
    {
      accessorKey: 'weight',
      header: 'Weight',
      cell: (info) => formatNumber(info.getValue<number>()),
    },
    {
      id: 'chance',
      header: 'Chance',
      cell: (info) => {
        const weight = info.row.original.weight;

        return totalWeight > 0 ? formatPercent(weight / totalWeight) : '—';
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: (info) => formatDate(info.getValue<string>()),
    },
  ];

  return <DataTable columns={columns} data={data.wheelSegments} />;
};
