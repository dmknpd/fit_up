import { Suspense } from 'react';
import { PageWrapper } from '@/components/molecules/PageWrapper';
import { PreloadQuery } from '@/lib/apollo/server';
import { ExercisesDocument } from '@/lib/graphql/__generated__/graphql';
import {
  ExerciseList,
  ExerciseListSkeleton,
} from '../components/exercise/exercise-list';
import { CreateExerciseModal } from '../components/exercise/create-exercise-modal';
import { ActionMenu } from '../components/action-menu';

export default function ExercisesPage() {
  return (
    <PageWrapper
      title="Exercises"
      description="Explore exercises with detailed guides and variations"
      actions={
        <>
          <CreateExerciseModal />
          <ActionMenu />
        </>
      }
    >
      <PreloadQuery
        query={ExercisesDocument}
        variables={{ page: 1, limit: 12 }}
      >
        <Suspense fallback={<ExerciseListSkeleton />}>
          <ExerciseList />
        </Suspense>
      </PreloadQuery>
    </PageWrapper>
  );
}
