import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { REMOVE_FILE_JOB, STORAGE_QUEUE } from './storage-queue.constants';

@Injectable()
export class StorageQueueService {
  private readonly logger = new Logger(StorageQueueService.name);

  constructor(@InjectQueue(STORAGE_QUEUE) private readonly queue: Queue) {}

  async remove(path: string): Promise<void> {
    await this.removeMany([path]);
  }

  async removeMany(paths: string[]): Promise<void> {
    if (paths.length === 0) return;

    try {
      await this.queue.add(REMOVE_FILE_JOB, { paths });
    } catch (error) {
      this.logger.warn(
        `Failed to enqueue storage cleanup [${paths.join(', ')}]: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
