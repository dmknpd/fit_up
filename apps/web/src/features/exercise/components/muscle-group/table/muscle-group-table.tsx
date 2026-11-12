'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { DeleteMuscleGroupModal } from '../modals/delete-muscle-group-modal';
import { UpdateMuscleGroupModal } from '../modals/update-muscle-group-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { MuscleGroupTable_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';
import { GetMuscleGroupsQuery } from './muscle-group-table.queries';

export const MuscleGroupTable = () => {
  const { data } = useSuspenseQuery(GetMuscleGroupsQuery);

  const columns: ColumnDef<
    DataTableFeatures,
    MuscleGroupTable_MuscleGroupFragment
  >[] = [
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
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => {
        const muscleGroup = info.row.original;
        return (
          <div className="flex gap-2">
            <UpdateMuscleGroupModal muscleGroup={muscleGroup} />
            <DeleteMuscleGroupModal muscleGroup={muscleGroup} />
          </div>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={data.muscleGroups} />;
};
