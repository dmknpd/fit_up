import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CreateQuestPage from '@/features/quest/pages/create-quest-page';

export const metadata = pageMetadata(PAGE_METADATA.QUEST_CREATE);

export default async function Page() {
  return <CreateQuestPage />;
}
