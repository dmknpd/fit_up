export function calculateSessionXp(
  xpReward: number,
  completedSets: number,
  totalTargetSets: number,
): number {
  if (totalTargetSets <= 0) {
    return 0;
  }

  return Math.min(
    xpReward,
    Math.floor((xpReward * completedSets) / totalTargetSets),
  );
}
