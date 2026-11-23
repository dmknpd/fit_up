import type { Prisma } from '../prisma/generated/client';
import type { WorkoutSessionStatus } from '../prisma/generated/enums';

export interface QuestCompletedNotification {
  userId: string;
  name: string;
  xpReward: number;
}

export interface CoinNotification {
  userId: string;
  coins: number;
  packName: string;
}

export interface CoinAdjustmentNotification {
  userId: string;
  amount: number;
  note: string;
}

export interface CoinSpendNotification {
  userId: string;
  name: string;
  price: number;
}

export interface CoinRewardNotification {
  userId: string;
  name: string;
  amount: number;
}

export type NotifiedWorkoutStatus = Exclude<
  WorkoutSessionStatus,
  'active' | 'aborted'
>;

export interface SupportTicketReplyNotification {
  userId: string;
  subject: string;
}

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
