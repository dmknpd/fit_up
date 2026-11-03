import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import UpdateWorkoutPlanPage from '@/features/workout/pages/update-workout-plan-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT_EDIT);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <UpdateWorkoutPlanPage slug={slug} />;
}
