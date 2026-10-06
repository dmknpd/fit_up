import type { Job } from 'bullmq';
import type {
  QuestCompletedNotification,
  WorkoutSessionCompletedNotification,
} from '../../notification/notification.types';

export const NOTIFICATION_QUEUE = 'notification';

export const NotificationJob = {
  QuestCompleted: `${NOTIFICATION_QUEUE}:quest-completed`,
  WorkoutSessionCompleted: `${NOTIFICATION_QUEUE}:workout-session-completed`,
} as const;

export type NotificationJob =
  (typeof NotificationJob)[keyof typeof NotificationJob];

export type NotificationJobDataMap = {
  [NotificationJob.QuestCompleted]: QuestCompletedNotification;
  [NotificationJob.WorkoutSessionCompleted]: WorkoutSessionCompletedNotification;
};

export type NotificationJobData = NotificationJobDataMap[NotificationJob];

export type NotificationJobPayload = {
  [K in NotificationJob]: Job<NotificationJobDataMap[K], void, K>;
}[NotificationJob];
