import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CoinsPage from '@/features/coin/pages/coins-page';

export const metadata = pageMetadata(PAGE_METADATA.COINS);

export default async function Page() {
  return <CoinsPage />;
}
