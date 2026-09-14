import UpdateExercisePage from '@/features/exercise/pages/update-exercise-page';

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <UpdateExercisePage slug={slug} />;
}
