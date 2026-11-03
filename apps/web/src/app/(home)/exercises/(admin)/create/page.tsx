import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CreateExercisePage from '@/features/exercise/pages/create-exercise-page';

export const metadata = pageMetadata(PAGE_METADATA.EXERCISE_CREATE);

export default async function Page() {
  return <CreateExercisePage />;
}
