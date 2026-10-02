import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  CreateNotificationParams,
  NotificationService,
} from '../notification.service';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
} from './notification-queue.constants';

@Processor(NOTIFICATION_QUEUE)
export class NotificationQueueProcessor extends WorkerHost {
  constructor(private readonly notificationService: NotificationService) {
    super();
  }

  async process(job: Job<CreateNotificationParams, void, NotificationJob>) {
    switch (job.name) {
      case NotificationJob.Create:
        return this.notificationService.create(job.data);
      default:
        throw new Error(`Unknown job "${job.name}" on "${NOTIFICATION_QUEUE}"`);
    }
  }
}
