'use client';

import { useState } from 'react';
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
  const [deleteItem, setDeleteItem] =
    useState<ExerciseTypeTable_ExerciseTypeFragment | null>(null);
  const [editItem, setEditItem] =
    useState<ExerciseTypeTable_ExerciseTypeFragment | null>(null);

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
      cell: (info) => (
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setEditItem(info.row.original)}
          >
            <PencilIcon />
          </Button>
          <Button
            variant="destructive"
            size="icon"
            onClick={() => setDeleteItem(info.row.original)}
          >
            <TrashIcon />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={data.exerciseTypes} />
      {editItem && (
        <UpdateExerciseTypeModal
          open={!!editItem}
          onOpenChange={(open) => {
            if (!open) setEditItem(null);
          }}
          exerciseType={editItem}
        />
      )}
      {deleteItem && (
        <DeleteExerciseTypeModal
          open={!!deleteItem}
          onOpenChange={(open) => {
            if (!open) setDeleteItem(null);
          }}
          exerciseType={deleteItem}
        />
      )}
    </>
  );
};
