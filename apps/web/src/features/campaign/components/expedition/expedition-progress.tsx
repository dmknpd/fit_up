import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';

interface ExpeditionProgressProps {
  progress: number;
  label?: string;
}

export const ExpeditionProgress = ({
  progress,
  label = 'In progress',
}: ExpeditionProgressProps) => (
  <Progress value={progress} className="flex flex-col gap-1">
    <div className="flex items-center justify-between text-sm">
      <ProgressLabel className="text-sm font-medium sm:text-lg">
        {label}
      </ProgressLabel>
      <ProgressValue className="text-sm text-muted-foreground tabular-nums sm:text-lg">
        {() => `${Math.floor(progress)}%`}
      </ProgressValue>
    </div>
  </Progress>
);
