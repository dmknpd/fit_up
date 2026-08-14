'use client';

import { useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon, TrashIcon } from 'lucide-react';

import { EquipmentsDocument } from '@/lib/graphql/__generated__/graphql';
import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Button } from '@/components/atoms/Button';
import { DeleteEquipmentModal } from './delete-equipment-modal';
import { UpdateEquipmentModal } from './update-equipment-modal';

import type { EquipmentsQuery } from '@/lib/graphql/__generated__/graphql';
import type { ColumnDef } from '@tanstack/react-table';

type Row = EquipmentsQuery['equipments'][number];

export const EquipmentTable = () => {
  const { data } = useSuspenseQuery(EquipmentsDocument);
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
      <DataTable columns={columns} data={data.equipments} />
      {editItem && (
        <UpdateEquipmentModal
          open={!!editItem}
          onOpenChange={(open) => {
            if (!open) setEditItem(null);
          }}
          equipment={editItem}
        />
      )}
      {deleteItem && (
        <DeleteEquipmentModal
          open={!!deleteItem}
          onOpenChange={(open) => {
            if (!open) setDeleteItem(null);
          }}
          equipment={deleteItem}
        />
      )}
    </>
  );
};
