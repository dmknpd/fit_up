import ExerciseDetailPage from '@/features/exercise/pages/exercise-detail-page';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <ExerciseDetailPage id={id} />;
}
