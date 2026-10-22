import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { CoinMenu } from '../components/coin-menu';

export default function CoinsPage() {
  return (
    <PageWrapper pageMetadata={PAGE_METADATA.COINS} actions={<CoinMenu />}>
      Coins
    </PageWrapper>
  );
}
