import WorkoutSessionStartPage from '@/features/workout/pages/workout-session-start-page';

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <WorkoutSessionStartPage slug={slug} />;
}
