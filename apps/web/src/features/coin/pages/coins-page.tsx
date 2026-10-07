import { PageWrapper } from '@/components/molecules/PageWrapper';
import { CoinMenu } from '../components/coin-menu';

export default function CoinsPage() {
  return (
    <PageWrapper
      title="Coins"
      description="View your balance and transaction history"
      actions={<CoinMenu />}
    >
      Coins
    </PageWrapper>
  );
}
