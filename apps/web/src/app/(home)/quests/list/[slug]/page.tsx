import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import QuestDetailPage from '@/features/quest/pages/quest-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.QUEST);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <QuestDetailPage slug={slug} />;
}
