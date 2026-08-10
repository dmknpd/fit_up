import { PageWrapper } from '@/components/molecules/PageWrapper';
import { ActionMenu } from '../components/action-menu';

export default function ExercisesPage() {
  return (
    <PageWrapper
      title="Exercises"
      description="Explore exercises with detailed guides and variations"
      actions={<ActionMenu />}
    >
      <div></div>
    </PageWrapper>
  );
}
