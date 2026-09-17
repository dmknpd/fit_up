import { Suspense } from 'react';
import { PlusIcon } from 'lucide-react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { NavLink } from '@/components/atoms/NavLink';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { ROUTES } from '@/lib/routes';
import {
  WorkoutPlanList,
  WorkoutPlanListSkeleton,
} from '../components/workout-plan/list/workout-plan-list';
import {
  GetWorkoutPlansQuery,
  WORKOUT_PLANS_PAGE_SIZE,
} from '../components/workout-plan/list/workout-plan-list.queries';

export default function WorkoutsPage() {
  return (
    <PageWrapper
      title="Workouts"
      description="Explore workout plans designed to help you reach your goals"
      actions={
        <AdminOnly>
          <NavLink href={ROUTES.WORKOUT_CREATE} asButton>
            <PlusIcon />
            Add Plan
          </NavLink>
        </AdminOnly>
      }
    >
      <PreloadQuery
        query={GetWorkoutPlansQuery}
        variables={{ page: 1, limit: WORKOUT_PLANS_PAGE_SIZE }}
      >
        <Suspense fallback={<WorkoutPlanListSkeleton />}>
          <WorkoutPlanList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
