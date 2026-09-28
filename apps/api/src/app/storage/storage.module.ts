import { Global, Module } from '@nestjs/common';
import { StorageQueueProcessor } from './queue/storage-queue.processor';
import { StorageQueueService } from './queue/storage-queue.service';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [StorageService, StorageQueueService, StorageQueueProcessor],
  exports: [StorageService, StorageQueueService],
})
export class StorageModule {}
