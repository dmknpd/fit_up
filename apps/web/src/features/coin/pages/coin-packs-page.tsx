import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { CoinMenu } from '../components/coin-menu';
import {
  CoinPackList,
  CoinPackListSkeleton,
} from '../components/coin-pack/list/coin-pack-list';
import { CreateCoinPackModal } from '../components/coin-pack/modals/create-coin-pack-modal';
import {
  COIN_PACKS_PAGE_SIZE,
  GetCoinPacksQuery,
} from '../components/coin-pack/list/coin-pack-list.queries';

export default function CoinPacksPage() {
  return (
    <PageWrapper
      title="Coin Packs"
      description="Manage coin packs and their pricing"
      actions={
        <>
          <AdminOnly>
            <CreateCoinPackModal />
          </AdminOnly>

          <CoinMenu />
        </>
      }
    >
      <PreloadQuery
        query={GetCoinPacksQuery}
        variables={{ page: 1, limit: COIN_PACKS_PAGE_SIZE }}
      >
        <Suspense fallback={<CoinPackListSkeleton />}>
          <CoinPackList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
