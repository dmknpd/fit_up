import WorkoutSessionHistoryDetailPage from '@/features/workout/pages/workout-session-history-detail-page';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <WorkoutSessionHistoryDetailPage sessionId={id} />;
}
