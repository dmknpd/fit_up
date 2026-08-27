import { PageWrapper } from '@/components/molecules/PageWrapper';
import { BackButton } from '@/components/atoms/BackButton';

export default function WorkoutSessionPage({
  sessionId,
}: {
  sessionId: string;
}) {
  return (
    <PageWrapper title="Workout Session" actions={<BackButton />}>
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-lg font-semibold">Session started</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Workout tracking is coming soon.
        </p>
        <p className="mt-4 break-all text-xs text-muted-foreground">
          {sessionId}
        </p>
      </div>
    </PageWrapper>
  );
}
