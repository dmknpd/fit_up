import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import {
  WorkoutPlanList,
  WorkoutPlanListSkeleton,
} from '../components/workout-plan/list/workout-plan-list';
import { GetWorkoutPlansQuery } from '../components/workout-plan/list/workout-plan-list.queries';

export default function WorkoutPage() {
  return (
    <PageWrapper
      title="Workout"
      description="Explore workout plans designed to help you reach your goals"
      actions={
        <AdminOnly>
          <div>adminonly</div>
        </AdminOnly>
      }
    >
      <PreloadQuery
        query={GetWorkoutPlansQuery}
        variables={{ page: 1, limit: 12 }}
      >
        <Suspense fallback={<WorkoutPlanListSkeleton />}>
          <WorkoutPlanList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
