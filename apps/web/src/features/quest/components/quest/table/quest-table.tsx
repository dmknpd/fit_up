'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon, TrashIcon } from 'lucide-react';

import { formatDate } from '@/lib/utils';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Button } from '@/components/atoms/Button';
import { NavLink } from '@/components/atoms/NavLink';
import { ROUTES } from '@/lib/routes';
import { DeleteQuestModal } from '../modals/delete-quest-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { QuestTable_QuestFragment } from '@/lib/graphql/__generated__/graphql';
import { GetQuestsQuery } from './quest-table.queries';

export const QuestTable = () => {
  const { data } = useSuspenseQuery(GetQuestsQuery);

  const columns: ColumnDef<DataTableFeatures, QuestTable_QuestFragment>[] = [
    {
      accessorKey: 'title',
      header: 'Title',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'type',
      header: 'Type',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'goal',
      header: 'Goal',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'targetValue',
      header: 'Target',
      cell: (info) => info.getValue(),
    },
    {
      accessorKey: 'xpReward',
      header: 'XP Reward',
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
        const quest = info.row.original;

        return (
          <div className="flex gap-2">
            <NavLink
              asButton
              variant="secondary"
              size="icon"
              href={ROUTES.QUESTS_EDIT(quest.id)}
              aria-label={`Edit ${quest.title}`}
            >
              <PencilIcon />
            </NavLink>
            <DeleteQuestModal
              quest={quest}
              trigger={
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={`Delete ${quest.title}`}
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

  return <DataTable columns={columns} data={data.quests} />;
};
