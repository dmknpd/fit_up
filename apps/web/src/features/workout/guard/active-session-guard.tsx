'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client/react';

import { ROUTES } from '@/lib/routes';
import { PageLoader } from '@/components/atoms/PageLoader';
import { ActiveWorkoutSessionGuardQuery } from './active-session-guard.queries';

export function ActiveSessionGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { data, loading } = useQuery(ActiveWorkoutSessionGuardQuery, {
    fetchPolicy: 'network-only',
  });

  const hasActiveSession = !!data?.activeWorkoutSession;
  const isCurrentSessionPage = pathname === ROUTES.WORKOUT_CURRENT;

  useEffect(() => {
    if (hasActiveSession && !isCurrentSessionPage) {
      router.replace(ROUTES.WORKOUT_CURRENT);
      return;
    }

    if (!hasActiveSession && isCurrentSessionPage) {
      router.replace(ROUTES.WORKOUTS);
    }
  }, [hasActiveSession, isCurrentSessionPage, router]);

  const redirectPending =
    (hasActiveSession && !isCurrentSessionPage) ||
    (!hasActiveSession && isCurrentSessionPage);

  if (loading || redirectPending) {
    return <PageLoader />;
  }

  return children;
}
