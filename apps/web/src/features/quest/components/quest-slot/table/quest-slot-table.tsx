'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { DeleteQuestSlotModal } from '../modals/delete-quest-slot-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { QuestSlotTable_QuestSlotFragment } from '@/lib/graphql/__generated__/graphql';
import { GetQuestSlotsQuery } from './quest-slot-table.queries';

export const QuestSlotTable = () => {
  const { data } = useSuspenseQuery(GetQuestSlotsQuery);

  const columns: ColumnDef<
    DataTableFeatures,
    QuestSlotTable_QuestSlotFragment
  >[] = [
    {
      accessorKey: 'type',
      header: 'Type',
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
        const questSlot = info.row.original;

        return <DeleteQuestSlotModal questSlot={questSlot} />;
      },
    },
  ];

  return <DataTable columns={columns} data={data.questSlots} />;
};
