'use client';

import { useEffect, useState } from 'react';

const TICK_MS = 1000;

const toTime = (date: string) => new Date(date).getTime();

export type ExpeditionTiming = {
  startedAt: string;
  readyAt: string;
};

export type ExpeditionProgress = {
  progress: number;
  remainingSeconds: number;
  isReady: boolean;
};

export function useExpeditionProgress({
  startedAt,
  readyAt,
}: ExpeditionTiming): ExpeditionProgress {
  const start = toTime(startedAt);
  const ready = toTime(readyAt);
  const total = Math.max(1, ready - start);

  const [now, setNow] = useState<number | null>(null);

  const current = now ?? start;
  const remainingMs = Math.max(0, ready - current);
  const isReady = remainingMs <= 0;

  useEffect(() => {
    if (isReady) return;

    setNow(Date.now());
    const intervalId = window.setInterval(() => setNow(Date.now()), TICK_MS);

    return () => window.clearInterval(intervalId);
  }, [ready, isReady]);

  return {
    progress: Math.min(100, Math.max(0, ((current - start) / total) * 100)),
    remainingSeconds: Math.ceil(remainingMs / 1000),
    isReady,
  };
}
