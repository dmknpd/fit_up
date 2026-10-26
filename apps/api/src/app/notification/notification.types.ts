import type { Prisma } from '../prisma/generated/client';
import type { WorkoutSessionStatus } from '../prisma/generated/enums';

export interface QuestCompletedNotification {
  userId: string;
  name: string;
  xpReward: number;
}

export interface CoinDepositNotification {
  userId: string;
  coins: number;
  packName: string;
}

export type NotifiedWorkoutStatus = Exclude<
  WorkoutSessionStatus,
  'active' | 'aborted'
>;

export interface WorkoutSessionCompletedNotification {
  userId: string;
  name: string;
  status: NotifiedWorkoutStatus;
  xpReward: number;
}

export type CreateNotificationParams = Pick<
  Prisma.NotificationUncheckedCreateInput,
  'userId' | 'type' | 'title' | 'message'
>;
