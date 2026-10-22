import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import QuestsListPage from '@/features/quest/pages/quests-list-page';

export const metadata = pageMetadata(PAGE_METADATA.QUESTS_LIST);

export default async function Page() {
  return <QuestsListPage />;
}
