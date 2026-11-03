import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import ExerciseTypePage from '@/features/exercise/pages/exercise-type-page';

export const metadata = pageMetadata(PAGE_METADATA.EXERCISE_TYPES);

export default async function Page() {
  return <ExerciseTypePage />;
}
