import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WorkoutSessionHistoryDetailPage from '@/features/workout/pages/workout-session-history-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT_HISTORY);

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <WorkoutSessionHistoryDetailPage sessionId={id} />;
}
