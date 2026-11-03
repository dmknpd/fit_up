import { Suspense } from 'react';
import { PlusIcon } from 'lucide-react';

import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PAGE_METADATA } from '@/lib/page-metadata';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { NavLink } from '@/components/atoms/NavLink';
import { ROUTES } from '@/lib/routes';
import { ExerciseMenu } from '../components/exercise-menu';
import {
  ExerciseList,
  ExerciseListSkeleton,
} from '../components/exercise/list/exercise-list';
import {
  EXERCISES_PAGE_SIZE,
  GetExercisesQuery,
} from '../components/exercise/list/exercise-list.queries';

export default function ExercisesPage() {
  return (
    <PageWrapper
      pageMetadata={PAGE_METADATA.EXERCISES}
      actions={
        <AdminOnly>
          <NavLink href={ROUTES.EXERCISE_CREATE} asButton>
            <PlusIcon />
            Add Exercise
          </NavLink>
          <ExerciseMenu />
        </AdminOnly>
      }
    >
      <PreloadQuery
        query={GetExercisesQuery}
        variables={{ page: 1, limit: EXERCISES_PAGE_SIZE }}
      >
        <Suspense fallback={<ExerciseListSkeleton />}>
          <ExerciseList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
