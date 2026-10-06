import type { Job } from 'bullmq';
import type { QuestCompletedNotification } from '../../notification/notification.service';

export const NOTIFICATION_QUEUE = 'notification';

export const NotificationJob = {
  QuestCompleted: `${NOTIFICATION_QUEUE}:quest-completed`,
} as const;

export type NotificationJob =
  (typeof NotificationJob)[keyof typeof NotificationJob];

export type NotificationJobDataMap = {
  [NotificationJob.QuestCompleted]: QuestCompletedNotification;
};

export type NotificationJobData = NotificationJobDataMap[NotificationJob];

export type NotificationJobPayload = {
  [K in NotificationJob]: Job<NotificationJobDataMap[K], void, K>;
}[NotificationJob];
