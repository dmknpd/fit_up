import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WorkoutSessionStartPage from '@/features/workout/pages/workout-session-start-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT_START);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <WorkoutSessionStartPage slug={slug} />;
}
