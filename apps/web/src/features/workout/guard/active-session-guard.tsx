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
  const isHistoryPage =
    pathname === ROUTES.WORKOUT_HISTORIES ||
    pathname.startsWith(`${ROUTES.WORKOUT_HISTORIES}/`);

  const isAllowedWithActiveSession = isCurrentSessionPage || isHistoryPage;

  useEffect(() => {
    if (hasActiveSession && !isAllowedWithActiveSession) {
      router.replace(ROUTES.WORKOUT_CURRENT);
      return;
    }

    if (!hasActiveSession && isCurrentSessionPage) {
      router.replace(ROUTES.WORKOUTS);
    }
  }, [
    hasActiveSession,
    isAllowedWithActiveSession,
    isCurrentSessionPage,
    router,
  ]);

  const redirectPending =
    (hasActiveSession && !isAllowedWithActiveSession) ||
    (!hasActiveSession && isCurrentSessionPage);

  if (loading || redirectPending) {
    return <PageLoader />;
  }

  return children;
}
