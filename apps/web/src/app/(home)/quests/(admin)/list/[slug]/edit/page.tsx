import UpdateQuestPage from '@/features/quest/pages/update-quest-page';

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <UpdateQuestPage slug={slug} />;
}
