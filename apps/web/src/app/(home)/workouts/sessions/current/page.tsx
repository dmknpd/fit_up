import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WorkoutSessionPage from '@/features/workout/pages/workout-session-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT_CURRENT);

export default function Page() {
  return <WorkoutSessionPage />;
}
