import { Module } from '@nestjs/common';
import { NotificationQueueProcessor } from './queue/notification-queue.processor';
import { NotificationResolver } from './notification.resolver';
import { NotificationService } from './notification.service';

@Module({
  providers: [
    NotificationResolver,
    NotificationService,
    NotificationQueueProcessor,
  ],
  exports: [NotificationService],
})
export class NotificationModule {}
