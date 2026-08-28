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
  const isSessionPage = pathname?.startsWith(ROUTES.WORKOUT_SESSIONS) ?? false;

  const { data, loading } = useQuery(ActiveWorkoutSessionQuery, {
    skip: isSessionPage,
    fetchPolicy: 'network-only',
  });
  const router = useRouter();

  const activeSessionId = data?.activeWorkoutSession?.id;
  const redirectPending = Boolean(activeSessionId && !isSessionPage);

  useEffect(() => {
    if (activeSessionId && !isSessionPage) {
      router.replace(ROUTES.WORKOUT_SESSION(activeSessionId));
    }
  }, [activeSessionId, isSessionPage, router]);

  if (loading || redirectPending) {
    return <PageLoader />;
  }

  return children;
}
