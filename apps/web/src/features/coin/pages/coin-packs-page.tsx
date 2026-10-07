import { PageWrapper } from '@/components/molecules/PageWrapper';
import { CoinMenu } from '../components/coin-menu';

export default function CoinPacksPage() {
  return (
    <PageWrapper
      title="Coin Packs"
      description="Choose a pack and top up your balance"
      actions={<CoinMenu />}
    >
      Coin Packs
    </PageWrapper>
  );
}
