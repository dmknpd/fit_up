export const NOTIFICATION_QUEUE = 'notification';

export const NotificationJob = {
  Create: `${NOTIFICATION_QUEUE}:create`,
} as const;

export type NotificationJob =
  (typeof NotificationJob)[keyof typeof NotificationJob];
