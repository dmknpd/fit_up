export interface ExpeditionStats {
  duration: number;
  reward: number;
  bonusPercent: number;
}

export interface CalculateExpeditionStatsParams {
  baseDuration: number;
  baseReward: number;
  requiredLevel: number;
  playerLevel: number;
}
