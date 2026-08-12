'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';
import { TrashIcon } from 'lucide-react';

import { MuscleGroupsDocument } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Button } from '@/components/atoms/Button';
import { DeleteMuscleGroupModal } from './delete-muscle-group-modal';

import type { MuscleGroupsQuery } from '@/lib/graphql/__generated__/graphql';
import type { ColumnDef } from '@tanstack/react-table';

type Row = MuscleGroupsQuery['muscleGroups'][number];

export const MuscleGroupTable = () => {
  const { data } = useSuspenseQuery(MuscleGroupsDocument);
  const [deleteItem, setDeleteItem] = useState<Row | null>(null);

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
        <Button
          variant="destructive"
          size="icon"
          onClick={() => setDeleteItem(info.row.original)}
        >
          <TrashIcon />
        </Button>
      ),
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={data.muscleGroups} />
      {deleteItem && (
        <DeleteMuscleGroupModal
          open={!!deleteItem}
          onOpenChange={(open) => {
            if (!open) setDeleteItem(null);
          }}
          item={deleteItem}
        />
      )}
    </>
  );
};
