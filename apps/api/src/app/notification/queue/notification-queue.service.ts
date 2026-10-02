import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import { CreateNotificationParams } from '../notification.service';
import {
  NOTIFICATION_QUEUE,
  NotificationJob,
} from './notification-queue.constants';

@Injectable()
export class NotificationQueueService {
  constructor(
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly queue: Queue<
      CreateNotificationParams,
      void,
      NotificationJob
    >,
  ) {}

  async create(params: CreateNotificationParams): Promise<void> {
    await this.queue.add(NotificationJob.Create, params);
  }
}
