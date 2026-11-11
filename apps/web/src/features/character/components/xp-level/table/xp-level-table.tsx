'use client';

import { useSuspenseQuery } from '@apollo/client/react';

import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { useIsAdmin } from '@/lib/auth/auth-context';
import { DeleteXpLevelModal } from '../modals/delete-xp-level-modal';
import { UpdateXpLevelModal } from '../modals/update-xp-level-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { XpLevelTable_XpLevelFragment } from '@/lib/graphql/__generated__/graphql';
import { GetXpLevelsQuery } from './xp-level-table.queries';

export const XpLevelTable = () => {
  const { data } = useSuspenseQuery(GetXpLevelsQuery);
  const isAdmin = useIsAdmin();

  const maxLevel = data.xpLevels.reduce(
    (max, xpLevel) => Math.max(max, xpLevel.level),
    0,
  );

  const actionColumn: ColumnDef<
    DataTableFeatures,
    XpLevelTable_XpLevelFragment
  > = {
    id: 'actions',
    header: 'Actions',
    cell: (info) => {
      const xpLevel = info.row.original;
      const isLastLevel = xpLevel.level === maxLevel;

      return (
        <div className="flex gap-2">
          <UpdateXpLevelModal xpLevel={xpLevel} />

          {isLastLevel && <DeleteXpLevelModal xpLevel={xpLevel} />}
        </div>
      );
    },
  };

  const columns: ColumnDef<DataTableFeatures, XpLevelTable_XpLevelFragment>[] =
    [
      {
        accessorKey: 'level',
        header: 'Level',
        cell: (info) => info.getValue(),
      },
      {
        accessorKey: 'xpRequired',
        header: 'XP Required',
        cell: (info) => info.getValue(),
      },
      ...(isAdmin ? [actionColumn] : []),
    ];

  return <DataTable columns={columns} data={data.xpLevels} />;
};
