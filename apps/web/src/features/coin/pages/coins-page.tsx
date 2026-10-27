import { Suspense } from 'react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import {
  CoinBalance,
  CoinBalanceSkeleton,
} from '../components/coin-balance/coin-balance';
import { GetCoinBalanceQuery } from '../components/coin-balance/coin-balance.queries';
import { CoinMenu } from '../components/coin-menu';
import {
  CoinTransactionList,
  CoinTransactionListSkeleton,
} from '../components/coin-transaction/coin-transaction-list';
import {
  COIN_TRANSACTIONS_PAGE_SIZE,
  GetMyCoinTransactionsQuery,
} from '../components/coin-transaction/coin-transaction.queries';

export default function CoinsPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.COINS} actions={<CoinMenu />}>
      <div className="flex flex-col gap-6">
        <PreloadQuery query={GetCoinBalanceQuery}>
          <Suspense fallback={<CoinBalanceSkeleton />}>
            <CoinBalance />
          </Suspense>
        </PreloadQuery>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Transactions</h2>

          <PreloadQuery
            query={GetMyCoinTransactionsQuery}
            variables={{ page: 1, limit: COIN_TRANSACTIONS_PAGE_SIZE }}
          >
            <Suspense fallback={<CoinTransactionListSkeleton />}>
              <CoinTransactionList />
            </Suspense>
          </PreloadQuery>
        </section>
      </div>
    </PageWrapper>
  );
}
