import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CoinPacksPage from '@/features/coin/pages/coin-packs-page';

export const metadata = pageMetadata(PAGE_METADATA.COIN_PACKS);

export default async function Page() {
  return <CoinPacksPage />;
}
