import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import ExerciseDetailPage from '@/features/exercise/pages/exercise-detail-page';

export const metadata = pageMetadata(PAGE_METADATA.EXERCISE);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <ExerciseDetailPage slug={slug} />;
}
