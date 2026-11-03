import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WorkoutsPage from '@/features/workout/pages/workouts-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUTS);

export default async function Page() {
  return <WorkoutsPage />;
}
