import type { Job } from 'bullmq';
import type {
  CoinAdjustmentNotification,
  CoinNotification,
  CoinRewardNotification,
  CoinSpendNotification,
  QuestCompletedNotification,
  SupportTicketReplyNotification,
  WorkoutSessionCompletedNotification,
} from '../../notification/notification.types';

export const NOTIFICATION_QUEUE = 'notification';

export const NotificationJob = {
  QuestCompleted: `${NOTIFICATION_QUEUE}:quest-completed`,
  WorkoutSessionCompleted: `${NOTIFICATION_QUEUE}:workout-session-completed`,
  CoinDeposit: `${NOTIFICATION_QUEUE}:coin-deposit`,
  CoinRefund: `${NOTIFICATION_QUEUE}:coin-refund`,
  CoinAdjustment: `${NOTIFICATION_QUEUE}:coin-adjustment`,
  CoinSpend: `${NOTIFICATION_QUEUE}:coin-spend`,
  CoinReward: `${NOTIFICATION_QUEUE}:coin-reward`,
  SupportTicketReply: `${NOTIFICATION_QUEUE}:support-ticket-reply`,
} as const;

export type NotificationJob =
  (typeof NotificationJob)[keyof typeof NotificationJob];

export type NotificationJobDataMap = {
  [NotificationJob.QuestCompleted]: QuestCompletedNotification;
  [NotificationJob.WorkoutSessionCompleted]: WorkoutSessionCompletedNotification;
  [NotificationJob.CoinDeposit]: CoinNotification;
  [NotificationJob.CoinRefund]: CoinNotification;
  [NotificationJob.CoinAdjustment]: CoinAdjustmentNotification;
  [NotificationJob.CoinSpend]: CoinSpendNotification;
  [NotificationJob.CoinReward]: CoinRewardNotification;
  [NotificationJob.SupportTicketReply]: SupportTicketReplyNotification;
};

export type NotificationJobData = NotificationJobDataMap[NotificationJob];

export type NotificationJobPayload = {
  [K in NotificationJob]: Job<NotificationJobDataMap[K], void, K>;
}[NotificationJob];
