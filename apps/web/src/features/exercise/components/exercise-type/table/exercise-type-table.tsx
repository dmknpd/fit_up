'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon, TrashIcon } from 'lucide-react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Button } from '@/components/atoms/Button';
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
            <UpdateExerciseTypeModal
              exerciseType={exerciseType}
              trigger={
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Edit ${exerciseType.name}`}
                >
                  <PencilIcon />
                </Button>
              }
            />
            <DeleteExerciseTypeModal
              exerciseType={exerciseType}
              trigger={
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={`Delete ${exerciseType.name}`}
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

  return <DataTable columns={columns} data={data.exerciseTypes} />;
};
