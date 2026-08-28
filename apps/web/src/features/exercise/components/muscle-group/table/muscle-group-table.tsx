'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon, TrashIcon } from 'lucide-react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Button } from '@/components/atoms/Button';
import { DeleteMuscleGroupModal } from '../modals/delete-muscle-group-modal';
import { UpdateMuscleGroupModal } from '../modals/update-muscle-group-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { MuscleGroupTable_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';
import { GetMuscleGroupsQuery } from './muscle-group-table.queries';

type Row = MuscleGroupTable_MuscleGroupFragment;

export const MuscleGroupTable = () => {
  const { data } = useSuspenseQuery(GetMuscleGroupsQuery);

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
    {
      id: 'actions',
      header: 'Actions',
      cell: (info) => {
        const muscleGroup = info.row.original;
        return (
          <div className="flex gap-2">
            <UpdateMuscleGroupModal
              muscleGroup={muscleGroup}
              trigger={
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Edit ${muscleGroup.name}`}
                >
                  <PencilIcon />
                </Button>
              }
            />
            <DeleteMuscleGroupModal
              muscleGroup={muscleGroup}
              trigger={
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={`Delete ${muscleGroup.name}`}
                >
                  <TrashIcon />
                </Button>
              }
            />
          </div>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={data.muscleGroups} />;
};
