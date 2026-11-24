import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import type {
  CoinAdjustmentNotification,
  CoinNotification,
  CoinRewardNotification,
  CoinSpendNotification,
  QuestCompletedNotification,
  SupportTicketReplyNotification,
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

  // Quests
  async questCompleted(data: QuestCompletedNotification): Promise<void> {
    await this.enqueue(NotificationJob.QuestCompleted, data);
  }

  // Workouts
  async workoutSessionCompleted(
    data: WorkoutSessionCompletedNotification,
  ): Promise<void> {
    await this.enqueue(NotificationJob.WorkoutSessionCompleted, data);
  }

  // Coins
  async coinDeposit(data: CoinNotification): Promise<void> {
    await this.enqueue(NotificationJob.CoinDeposit, data);
  }

  async coinRefund(data: CoinNotification): Promise<void> {
    await this.enqueue(NotificationJob.CoinRefund, data);
  }

  async coinAdjustment(data: CoinAdjustmentNotification): Promise<void> {
    await this.enqueue(NotificationJob.CoinAdjustment, data);
  }

  async coinSpend(data: CoinSpendNotification): Promise<void> {
    await this.enqueue(NotificationJob.CoinSpend, data);
  }

  async coinReward(data: CoinRewardNotification): Promise<void> {
    await this.enqueue(NotificationJob.CoinReward, data);
  }

  // Support tickets
  async supportTicketReply(
    data: SupportTicketReplyNotification,
  ): Promise<void> {
    await this.enqueue(NotificationJob.SupportTicketReply, data);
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
