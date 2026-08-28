import WorkoutSessionPage from '@/features/workout/pages/workout-session-page';

export default async function Page({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

  return <WorkoutSessionPage sessionId={sessionId} />;
}
