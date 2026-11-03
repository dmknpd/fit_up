import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import CreateWorkoutPlanPage from '@/features/workout/pages/create-workout-plan-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT_CREATE);

export default async function Page() {
  return <CreateWorkoutPlanPage />;
}
