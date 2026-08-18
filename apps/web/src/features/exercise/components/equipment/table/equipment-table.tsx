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
import { DeleteEquipmentModal } from '../modals/delete-equipment-modal';
import { UpdateEquipmentModal } from '../modals/update-equipment-modal';

import type { ColumnDef } from '@tanstack/react-table';
import { EquipmentTable_EquipmentFragment } from '@/lib/graphql/__generated__/graphql';
import { GetEquipmentsQuery } from './equipment-table.queries';

export const EquipmentTable = () => {
  const { data } = useSuspenseQuery(GetEquipmentsQuery);
  const [deleteItem, setDeleteItem] =
    useState<EquipmentTable_EquipmentFragment | null>(null);
  const [editItem, setEditItem] =
    useState<EquipmentTable_EquipmentFragment | null>(null);

  const columns: ColumnDef<
    DataTableFeatures,
    EquipmentTable_EquipmentFragment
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
