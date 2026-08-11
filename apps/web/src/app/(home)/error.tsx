'use client';

import { ErrorBanner } from '@/components/atoms/ErrorBanner';

export default function ExercisesError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <ErrorBanner
        message={error.message || 'Failed to load.'}
        onRetry={reset}
      />
    </div>
  );
}
