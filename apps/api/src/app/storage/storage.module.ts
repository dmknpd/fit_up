import { Global, Module } from '@nestjs/common';
import { StorageQueueProcessor } from './queue/storage-queue.processor';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [StorageService, StorageQueueProcessor],
  exports: [StorageService],
})
export class StorageModule {}
