import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import MuscleGroupPage from '@/features/exercise/pages/muscle-group-page';

export const metadata = pageMetadata(PAGE_METADATA.MUSCLE_GROUPS);

export default async function Page() {
  return <MuscleGroupPage />;
}
