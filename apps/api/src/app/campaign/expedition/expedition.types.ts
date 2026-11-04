export interface ExpeditionStats {
  duration: number;
  reward: number;
  durationMultiplier: number;
  rewardMultiplier: number;
}

export interface CalculateExpeditionStatsParams {
  baseDuration: number;
  baseReward: number;
  requiredLevel: number;
  playerLevel: number;
}
