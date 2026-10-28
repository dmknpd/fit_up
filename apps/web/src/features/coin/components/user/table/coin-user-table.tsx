'use client';

import { startTransition, useState } from 'react';
import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import {
  DataTable,
  type DataTableFeatures,
} from '@/components/molecules/DataTable';
import { Pagination } from '@/components/molecules/Pagination';
import { formatNumber } from '@/lib/utils';
import { AdjustUserCoinsModal } from '../modals/adjust-user-coins-modal';

import type { ColumnDef } from '@tanstack/react-table';
import type { CoinUserTable_ProfileFragment } from '@/lib/graphql/__generated__/graphql';
import {
  COIN_USERS_PAGE_SIZE,
  GetCoinUsersQuery,
} from './coin-user-table.queries';

export const CoinUserTable = () => {
  const [page, setPage] = useState(1);
  const { data } = useSuspenseQuery(GetCoinUsersQuery, {
    variables: { page, limit: COIN_USERS_PAGE_SIZE },
  });
  const { items, pagination } = data.users;

  const columns: ColumnDef<DataTableFeatures, CoinUserTable_ProfileFragment>[] =
    [
      {
        accessorKey: 'username',
        header: 'Username',
        cell: (info) => info.getValue(),
      },
      {
        accessorKey: 'balance',
        header: 'Balance',
        cell: (info) => (
          <span className="tabular-nums">
            {formatNumber(info.getValue<number>())}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: (info) => {
          const user = info.row.original;

          return (
            <AdjustUserCoinsModal
              user={user}
              trigger={
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Adjust coins for ${user.username}`}
                >
                  <PencilIcon />
                </Button>
              }
            />
          );
        },
      },
    ];

  return (
    <div className="flex flex-col gap-4">
      <DataTable columns={columns} data={items} />

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => {
          startTransition(() => setPage(nextPage));
        }}
      />
    </div>
  );
};
