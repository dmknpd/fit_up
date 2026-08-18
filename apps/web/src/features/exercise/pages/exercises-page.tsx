import { Suspense } from 'react';
import { gql } from '@apollo/client';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { AdminOnly } from '@/lib/auth/auth-context';
import { ActionMenu } from '../components/action-menu';
import {
  ExerciseList,
  ExerciseListSkeleton,
} from '../components/exercise/exercise-list';
import { CreateExerciseModal } from '../components/exercise/create-exercise-modal';
import { GetExercisesDocument } from '@/lib/graphql/__generated__/graphql';

// eslint-disable-next-line no-constant-condition
if (false) {
  gql`
    query GetExercises($page: Int, $limit: Int) {
      exercises(page: $page, limit: $limit) {
        items {
          ...ExerciseListItem_exercise
        }
        pagination {
          page
          limit
          totalCount
          totalPages
        }
      }
    }
  `;
}

export default function ExercisesPage() {
  return (
    <PageWrapper
      title="Exercises"
      description="Explore exercises with detailed guides and variations"
      actions={
        <AdminOnly>
          <CreateExerciseModal />
          <ActionMenu />
        </AdminOnly>
      }
    >
      <PreloadQuery
        query={GetExercisesDocument}
        variables={{ page: 1, limit: 12 }}
      >
        <Suspense fallback={<ExerciseListSkeleton />}>
          <ExerciseList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}