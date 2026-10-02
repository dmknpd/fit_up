import { Module } from '@nestjs/common';
import { NotificationQueueProcessor } from './queue/notification-queue.processor';
import { NotificationQueueService } from './queue/notification-queue.service';
import { NotificationResolver } from './notification.resolver';
import { NotificationService } from './notification.service';

@Module({
  providers: [
    NotificationResolver,
    NotificationService,
    NotificationQueueService,
    NotificationQueueProcessor,
  ],
  exports: [NotificationService, NotificationQueueService],
})
export class NotificationModule {}
