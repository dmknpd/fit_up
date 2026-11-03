import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CoinUsersPage from '@/features/coin/pages/coin-users-page';

export const metadata = pageMetadata(PAGE_METADATA.COIN_USERS);

export default async function Page() {
  return <CoinUsersPage />;
}
