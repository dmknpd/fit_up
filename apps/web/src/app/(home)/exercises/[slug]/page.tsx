import ExerciseDetailPage from '@/features/exercise/pages/exercise-detail-page';

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <ExerciseDetailPage slug={slug} />;
}
