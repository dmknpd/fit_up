import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { DataTableSkeleton } from '@/components/molecules/DataTable';
import { PreloadQuery } from '@/lib/apollo/server';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { CoinMenu } from '../components/coin-menu';
import { CoinUserTable } from '../components/user/table/coin-user-table';
import {
  COIN_USERS_PAGE_SIZE,
  GetCoinUsersQuery,
} from '../components/user/table/coin-user-table.queries';

export default function CoinUsersPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.COIN_USERS} actions={<CoinMenu />}>
      <PreloadQuery
        query={GetCoinUsersQuery}
        variables={{ page: 1, limit: COIN_USERS_PAGE_SIZE }}
      >
        <Suspense fallback={<DataTableSkeleton />}>
          <CoinUserTable />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
