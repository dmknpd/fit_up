import { EmptyBanner } from '@/components/atoms/EmptyBanner';
import { SectionCard } from '@/components/molecules/SectionCard';
import { WorkoutSessionHistoryListItem } from '@/features/workout/components/workout-session/history/workout-session-history-list-item';
import type { WorkoutSessionHistoryItem_WorkoutSessionFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { DASHBOARD_RECENT_LIMIT } from '../dashboard.queries';

interface RecentWorkoutsProps {
  sessions: WorkoutSessionHistoryItem_WorkoutSessionFragment[];
}

export function RecentWorkouts({ sessions }: RecentWorkoutsProps) {
  const recent = sessions.slice(0, DASHBOARD_RECENT_LIMIT);

  return (
    <SectionCard
      variant="flat"
      title="Recent workouts"
      link={{ href: ROUTES.WORKOUT_HISTORIES, label: 'View all' }}
    >
      {recent.length === 0 ? (
        <EmptyBanner
          title="No workouts yet"
          description="Finish your first workout session to see it here"
        />
      ) : (
        <ul className="space-y-3">
          {recent.map((session) => (
            <WorkoutSessionHistoryListItem key={session.id} session={session} />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
