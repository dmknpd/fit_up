'use client';

import { Check, CircleCheck } from 'lucide-react';

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface QuestProgressProps {
  progress: number;
  target: number;
  className?: string;
}

export function QuestProgress({
  progress,
  target,
  className,
}: QuestProgressProps) {
  const value = Math.min(progress, target);
  const isCompleted = target > 0 && value >= target;
  const percent = target > 0 ? (value / target) * 100 : 0;

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Progress
        value={percent}
        aria-valuetext={`${value} / ${target}`}
        className={cn(
          'flex-1 [&_[data-slot=progress-track]]:h-1.5',
          isCompleted &&
            '[&_[data-slot=progress-indicator]]:bg-mint-600 dark:[&_[data-slot=progress-indicator]]:bg-mint-400',
        )}
      />
      {isCompleted ? (
        <Check
          role="img"
          aria-label={`Completed: ${value} / ${target}`}
          className="size-4 shrink-0 text-mint-600 dark:text-mint-400"
        />
      ) : (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {value} / {target}
        </span>
      )}
    </div>
  );
}
