import WorkoutDetailPage from '@/features/workout/pages/workout-detail-page';

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <WorkoutDetailPage slug={slug} />;
}
