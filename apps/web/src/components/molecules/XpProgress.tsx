import { cn } from '@/lib/utils';
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';

interface XpProgressProps {
  totalXp: number;
  currentXp: number;
  label?: string;
  muted?: boolean;
}

export function XpProgress({
  totalXp,
  currentXp,
  label = 'XP',
  muted = false,
}: XpProgressProps) {
  const percent = totalXp > 0 ? Math.round((currentXp / totalXp) * 100) : 0;
  return (
    <Progress
      value={percent}
      aria-valuetext={`${currentXp} / ${totalXp}`}
      className={cn(
        muted &&
          '[&_[data-slot=progress-indicator]]:bg-muted-foreground/20 [&_[data-slot=progress-track]]:bg-muted-foreground/10',
      )}
    >
      <ProgressLabel className="text-xl font-semibold">{label}</ProgressLabel>
      <ProgressValue className="text-lg font-semibold">
        {() => `${currentXp} / ${totalXp}`}
      </ProgressValue>
    </Progress>
  );
}
