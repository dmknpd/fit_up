'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { DeleteExerciseTypeModal } from '../modals/delete-exercise-type-modal';
import { UpdateExerciseTypeModal } from '../modals/update-exercise-type-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { ExerciseTypeTable_ExerciseTypeFragment } from '@/lib/graphql/__generated__/graphql';
import { GetExerciseTypesQuery } from './exercise-type-table.queries';

export const ExerciseTypeTable = () => {
  const { data } = useSuspenseQuery(GetExerciseTypesQuery);

  const columns: ColumnDef<
    DataTableFeatures,
    ExerciseTypeTable_ExerciseTypeFragment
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
        const exerciseType = info.row.original;
        return (
          <div className="flex gap-2">
            <UpdateExerciseTypeModal exerciseType={exerciseType} />
            <DeleteExerciseTypeModal exerciseType={exerciseType} />
          </div>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={data.exerciseTypes} />;
};
