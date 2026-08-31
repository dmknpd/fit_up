'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client/react';

import { ROUTES } from '@/lib/routes';
import { graphql } from '@/lib/graphql/__generated__';
import { PageLoader } from '@/components/atoms/PageLoader';

const ActiveWorkoutSessionQuery = graphql(`
  query ActiveWorkoutSessionGuard {
    activeWorkoutSession {
      id
    }
  }
`);

export function ActiveSessionGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const { data, loading } = useQuery(ActiveWorkoutSessionQuery, {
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
