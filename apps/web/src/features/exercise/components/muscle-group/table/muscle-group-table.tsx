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
import { DeleteMuscleGroupModal } from '../modals/delete-muscle-group-modal';
import { UpdateMuscleGroupModal } from '../modals/update-muscle-group-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { MuscleGroupTable_MuscleGroupFragment } from '@/lib/graphql/__generated__/graphql';
import { GetMuscleGroupsQuery } from './muscle-group-table.queries';

type Row = MuscleGroupTable_MuscleGroupFragment;

export const MuscleGroupTable = () => {
  const { data } = useSuspenseQuery(GetMuscleGroupsQuery);
  const [deleteItem, setDeleteItem] = useState<Row | null>(null);
  const [editItem, setEditItem] = useState<Row | null>(null);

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
      <DataTable columns={columns} data={data.muscleGroups} />
      {editItem && (
        <UpdateMuscleGroupModal
          open={!!editItem}
          onOpenChange={(open) => {
            if (!open) setEditItem(null);
          }}
          muscleGroup={editItem}
        />
      )}
      {deleteItem && (
        <DeleteMuscleGroupModal
          open={!!deleteItem}
          onOpenChange={(open) => {
            if (!open) setDeleteItem(null);
          }}
          muscleGroup={deleteItem}
        />
      )}
    </>
  );
};
