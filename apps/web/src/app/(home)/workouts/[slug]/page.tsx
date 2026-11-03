import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WorkoutDetailPage from '@/features/workout/pages/workout-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <WorkoutDetailPage slug={slug} />;
}
