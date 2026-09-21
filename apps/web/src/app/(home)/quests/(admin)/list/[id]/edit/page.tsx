import UpdateQuestPage from '@/features/quest/pages/update-quest-page';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <UpdateQuestPage id={id} />;
}
