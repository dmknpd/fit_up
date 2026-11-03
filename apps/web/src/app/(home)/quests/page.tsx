import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import QuestsPage from '@/features/quest/pages/quests-page';

export const metadata = pageMetadata(PAGE_METADATA.QUESTS);

export default async function Page() {
  return <QuestsPage />;
}
