import { Processor, WorkerHost } from '@nestjs/bullmq';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
  NotificationJobPayload,
} from '../../queue/notification/notification-queue.constants';
import { NotificationService } from '../notification.service';

@Processor(NOTIFICATION_QUEUE)
export class NotificationQueueProcessor extends WorkerHost {
  constructor(private readonly notificationService: NotificationService) {
    super();
  }

  async process(job: NotificationJobPayload) {
    switch (job.name) {
      case NotificationJob.QuestCompleted:
        return this.notificationService.questCompleted(job.data);
      default:
        throw new Error(`Unknown job "${job.name}" on "${NOTIFICATION_QUEUE}"`);
    }
  }
}
