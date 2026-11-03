import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import ExercisesPage from '@/features/exercise/pages/exercises-page';

export const metadata = pageMetadata(PAGE_METADATA.EXERCISES);

export default async function Page() {
  return <ExercisesPage />;
}
