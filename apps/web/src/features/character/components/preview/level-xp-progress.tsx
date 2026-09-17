import { XpProgress } from '@/components/molecules/XpProgress';
import { Sparkles } from 'lucide-react';

interface LevelXpProgressProps {
  level: number;
  currentXp: number;
  nextLevelXp: number | null;
}

export function LevelXpProgress({
  level,
  currentXp,
  nextLevelXp,
}: LevelXpProgressProps) {
  return (
    <div>
      <XpProgress
        label={`Level ${level}`}
        totalXp={nextLevelXp ?? currentXp}
        currentXp={currentXp}
      />

      {nextLevelXp !== null && (
        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Sparkles className="size-3.5" />
          {Math.max(nextLevelXp - currentXp, 0)} XP to level {level + 1}
        </p>
      )}
    </div>
  );
}
