'use client';

import { useCallback, useEffect, useState } from 'react';

export function useCountdown() {
  const [timeLeft, setTimeLeft] = useState(0);
  const [targetTime, setTargetTime] = useState<number | null>(null);

  useEffect(() => {
    if (targetTime == null) return;

    const update = () => {
      const remainingMs = targetTime - Date.now();

      if (remainingMs <= 0) {
        setTimeLeft(0);
        setTargetTime(null);
        return;
      }

      setTimeLeft(Math.ceil(remainingMs / 1000));
    };

    update();
    const intervalId = window.setInterval(update, 250);

    return () => window.clearInterval(intervalId);
  }, [targetTime]);

  const start = useCallback((totalSeconds: number) => {
    const seconds = Math.max(0, totalSeconds);

    setTimeLeft(seconds);
    setTargetTime(Date.now() + seconds * 1000);
  }, []);

  const stop = useCallback(() => {
    setTargetTime(null);
    setTimeLeft(0);
  }, []);

  return { timeLeft, start, stop };
}
