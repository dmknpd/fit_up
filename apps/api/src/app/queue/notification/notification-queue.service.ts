import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import type { CreateNotificationParams } from '../../notification/notification.service';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
} from './notification-queue.constants';

@Injectable()
export class NotificationQueueService {
  private readonly logger = new Logger(NotificationQueueService.name);

  constructor(
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly queue: Queue<
      CreateNotificationParams,
      void,
      NotificationJob
    >,
  ) {}

  async create(params: CreateNotificationParams): Promise<void> {
    await this.enqueue(NotificationJob.Create, params);
  }

  private async enqueue(
    name: NotificationJob,
    data: CreateNotificationParams,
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
