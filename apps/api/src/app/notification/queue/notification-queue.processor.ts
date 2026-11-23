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
    const { name } = job;

    switch (name) {
      case NotificationJob.QuestCompleted:
        return this.notificationService.questCompleted(job.data);
      case NotificationJob.WorkoutSessionCompleted:
        return this.notificationService.workoutSessionCompleted(job.data);
      case NotificationJob.CoinDeposit:
        return this.notificationService.coinDeposit(job.data);
      case NotificationJob.CoinRefund:
        return this.notificationService.coinRefund(job.data);
      case NotificationJob.CoinAdjustment:
        return this.notificationService.coinAdjustment(job.data);
      case NotificationJob.CoinSpend:
        return this.notificationService.coinSpend(job.data);
      case NotificationJob.CoinReward:
        return this.notificationService.coinReward(job.data);
      case NotificationJob.SupportTicketReply:
        return this.notificationService.supportTicketReply(job.data);
      default:
        throw new Error(`Unknown job "${name}" on "${NOTIFICATION_QUEUE}"`);
    }
  }
}
