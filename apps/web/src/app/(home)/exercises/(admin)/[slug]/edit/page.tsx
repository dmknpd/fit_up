import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import UpdateExercisePage from '@/features/exercise/pages/update-exercise-page';

export const metadata = pageMetadata(PAGE_METADATA.EXERCISE_EDIT);

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <UpdateExercisePage slug={slug} />;
}
