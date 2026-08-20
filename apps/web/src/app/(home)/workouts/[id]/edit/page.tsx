import UpdateWorkoutPlanPage from '@/features/workout/pages/update-workout-plan-page';

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <UpdateWorkoutPlanPage id={id} />;
}
