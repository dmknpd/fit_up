'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { DeleteEquipmentModal } from '../modals/delete-equipment-modal';
import { UpdateEquipmentModal } from '../modals/update-equipment-modal';

import type { ColumnDef } from '@tanstack/react-table';
import { EquipmentTable_EquipmentFragment } from '@/lib/graphql/__generated__/graphql';
import { GetEquipmentsQuery } from './equipment-table.queries';

export const EquipmentTable = () => {
  const { data } = useSuspenseQuery(GetEquipmentsQuery);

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
      cell: (info) => {
        const equipment = info.row.original;
        return (
          <div className="flex gap-2">
            <UpdateEquipmentModal equipment={equipment} />
            <DeleteEquipmentModal equipment={equipment} />
          </div>
        );
      },
    },
  ];

  return <DataTable columns={columns} data={data.equipments} />;
};
