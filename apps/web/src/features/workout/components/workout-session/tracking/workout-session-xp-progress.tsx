import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';

interface WorkoutSessionXpProgressProps {
  totalXp: number;
  currentXp: number;
}

export function WorkoutSessionXpProgress({
  totalXp,
  currentXp,
}: WorkoutSessionXpProgressProps) {
  const percent = totalXp > 0 ? Math.round((currentXp / totalXp) * 100) : 0;
  return (
    <Progress value={percent} aria-valuetext={`${currentXp} / ${totalXp}`}>
      <ProgressLabel className="text-xl font-semibold">XP</ProgressLabel>
      <ProgressValue className="text-lg font-semibold">
        {() => `${currentXp} / ${totalXp}`}
      </ProgressValue>
    </Progress>
  );
}
