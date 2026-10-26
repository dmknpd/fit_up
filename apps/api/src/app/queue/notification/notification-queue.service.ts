import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import type {
  CoinDepositNotification,
  QuestCompletedNotification,
  WorkoutSessionCompletedNotification,
} from '../../notification/notification.types';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
  NotificationJobData,
} from './notification-queue.constants';

@Injectable()
export class NotificationQueueService {
  private readonly logger = new Logger(NotificationQueueService.name);

  constructor(
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly queue: Queue<NotificationJobData, void, NotificationJob>,
  ) {}

  async questCompleted(data: QuestCompletedNotification): Promise<void> {
    await this.enqueue(NotificationJob.QuestCompleted, data);
  }

  async workoutSessionCompleted(
    data: WorkoutSessionCompletedNotification,
  ): Promise<void> {
    await this.enqueue(NotificationJob.WorkoutSessionCompleted, data);
  }

  async coinDeposit(data: CoinDepositNotification): Promise<void> {
    await this.enqueue(NotificationJob.CoinDeposit, data);
  }

  private async enqueue(
    name: NotificationJob,
    data: NotificationJobData,
  ): Promise<void> {
    try {
      await this.queue.add(name, data);
    } catch (error) {
      this.logger.warn(
        `Failed to enqueue "${name}" for user ${data.userId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
