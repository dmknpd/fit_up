'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { ROUTES } from '@/lib/routes';

export default function WorkoutSessionError() {
  const router = useRouter();

  useEffect(() => {
    router.replace(ROUTES.WORKOUTS);
  }, [router]);

  return null;
}
