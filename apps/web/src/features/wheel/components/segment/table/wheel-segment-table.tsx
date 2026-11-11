'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon, TrashIcon } from 'lucide-react';

import { formatDate, formatNumber, formatPercent } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Button } from '@/components/atoms/Button';

import type { ColumnDef } from '@tanstack/react-table';
import type { WheelSegmentTable_WheelSegmentFragment } from '@/lib/graphql/__generated__/graphql';
import { DeleteWheelSegmentModal } from '../modals/delete-wheel-segment-modal';
import { UpdateWheelSegmentModal } from '../modals/update-wheel-segment-modal';
import { GetWheelSegmentsQuery } from './wheel-segment-table.queries';

export const WheelSegmentTable = () => {
  const { data } = useSuspenseQuery(GetWheelSegmentsQuery);

  const totalWeight = data.wheelSegments.reduce(
    (sum, segment) => sum + segment.weight,
    0,
  );

  const actionColumn: ColumnDef<
    DataTableFeatures,
    WheelSegmentTable_WheelSegmentFragment
  > = {
    id: 'actions',
    header: 'Actions',
    cell: (info) => {
      const segment = info.row.original;

      return (
        <div className="flex gap-2">
          <UpdateWheelSegmentModal
            segment={segment}
            trigger={
              <Button
                variant="secondary"
                size="icon"
                aria-label={`Edit segment ${segment.amount}`}
              >
                <PencilIcon />
              </Button>
            }
          />
          <DeleteWheelSegmentModal
            segment={segment}
            trigger={
              <Button
                variant="destructive"
                size="icon"
                aria-label={`Delete segment ${segment.amount}`}
              >
                <TrashIcon />
              </Button>
            }
          />
        </div>
      );
    },
  };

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
    actionColumn,
  ];

  return <DataTable columns={columns} data={data.wheelSegments} />;
};
