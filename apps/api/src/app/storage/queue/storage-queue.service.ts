import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { STORAGE_QUEUE, StorageJob } from './storage-queue.constants';

@Injectable()
export class StorageQueueService {
  private readonly logger = new Logger(StorageQueueService.name);

  constructor(
    @InjectQueue(STORAGE_QUEUE)
    private readonly queue: Queue<unknown, boolean, StorageJob>,
  ) {}

  async delete(path: string): Promise<void> {
    await this.deleteMany([path]);
  }

  async deleteMany(paths: string[]): Promise<void> {
    if (paths.length === 0) return;

    try {
      await this.queue.add(StorageJob.FileDelete, { paths });
    } catch (error) {
      this.logger.warn(
        `Failed to enqueue storage cleanup [${paths.join(', ')}]: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
