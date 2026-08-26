'use client';

import { Button } from '@/components/atoms/Button';

export function WorkoutSessionStart({ slug }: { slug: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <Button onClick={() => console.log('start')}>Start</Button>
    </div>
  );
}
