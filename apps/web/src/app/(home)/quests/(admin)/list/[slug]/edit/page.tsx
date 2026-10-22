import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import UpdateQuestPage from '@/features/quest/pages/update-quest-page';

export const metadata = pageMetadata(PAGE_METADATA.QUEST_EDIT);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <UpdateQuestPage slug={slug} />;
}
