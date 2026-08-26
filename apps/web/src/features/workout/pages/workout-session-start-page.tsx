import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';
import { WorkoutSessionStart } from '../components/workout-session/start/workout-session-start';

export default function WorkoutSessionStartPage({ slug }: { slug: string }) {
  return (
    <PageWrapper title="Workout session" actions={<BackButton />}>
      <WorkoutSessionStart slug={slug} />
    </PageWrapper>
  );
}
