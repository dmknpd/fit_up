import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NOTIFICATION_QUEUE } from './notification/notification-queue.constants';
import { NotificationQueueService } from './notification/notification-queue.service';
import { QUEST_QUEUE } from './quest/quest-queue.constants';
import { QuestQueueService } from './quest/quest-queue.service';
import { STORAGE_QUEUE } from './storage/storage-queue.constants';
import { StorageQueueService } from './storage/storage-queue.service';

/**
 * Owns the BullMQ connection, queue registration and every job producer.
 * Processors stay next to the domain modules they depend on.
 */
@Global()
@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          url: configService.getOrThrow<string>('REDIS_URL'),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000,
          },
          removeOnComplete: 50,
          removeOnFail: 100,
        },
      }),
    }),
    BullModule.registerQueue({ name: STORAGE_QUEUE }),
    BullModule.registerQueue({ name: NOTIFICATION_QUEUE }),
    BullModule.registerQueue({ name: QUEST_QUEUE }),
  ],
  providers: [StorageQueueService, NotificationQueueService, QuestQueueService],
  exports: [
    BullModule,
    StorageQueueService,
    NotificationQueueService,
    QuestQueueService,
  ],
})
export class QueueModule {}
