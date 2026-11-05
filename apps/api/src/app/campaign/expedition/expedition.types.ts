export interface ExpeditionStats {
  duration: number;
  reward: number;
}

export interface CalculateExpeditionStatsParams {
  baseDuration: number;
  baseReward: number;
  requiredLevel: number;
  playerLevel: number;
}
