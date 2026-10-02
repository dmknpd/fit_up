import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { STORAGE_QUEUE, StorageJob } from './storage-queue.constants';

export interface RemoveFileJobData {
  paths: string[];
}

@Injectable()
export class StorageQueueService {
  private readonly logger = new Logger(StorageQueueService.name);

  constructor(
    @InjectQueue(STORAGE_QUEUE)
    private readonly queue: Queue<RemoveFileJobData, boolean, StorageJob>,
  ) {}

  async delete(path: string): Promise<void> {
    await this.deleteMany([path]);
  }

  async deleteMany(paths: string[]): Promise<void> {
    if (paths.length === 0) return;

    await this.enqueue(StorageJob.Delete, { paths });
  }

  private async enqueue(
    name: StorageJob,
    data: RemoveFileJobData,
  ): Promise<void> {
    try {
      await this.queue.add(name, data);
    } catch (error) {
      this.logger.warn(
        `Failed to enqueue storage cleanup [${data.paths.join(', ')}]: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
