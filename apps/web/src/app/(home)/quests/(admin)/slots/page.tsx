import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import QuestSlotsPage from '@/features/quest/pages/quest-slots-page';

export const metadata = pageMetadata(PAGE_METADATA.QUEST_SLOTS);

export default async function Page() {
  return <QuestSlotsPage />;
}
