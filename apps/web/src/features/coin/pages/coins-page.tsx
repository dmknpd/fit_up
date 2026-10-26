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

export default function CoinsPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.COINS} actions={<CoinMenu />}>
      <PreloadQuery query={GetCoinBalanceQuery}>
        <Suspense fallback={<CoinBalanceSkeleton />}>
          <CoinBalance />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
