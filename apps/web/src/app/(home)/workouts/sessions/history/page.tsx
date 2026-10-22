import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

import WorkoutSessionHistoryPage from '@/features/workout/pages/workout-session-history-page';

export const metadata = pageMetadata(PAGE_METADATA.WORKOUT_HISTORIES);

export default function Page() {
  return <WorkoutSessionHistoryPage />;
}
