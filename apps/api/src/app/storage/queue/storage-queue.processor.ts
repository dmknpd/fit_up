import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  STORAGE_QUEUE,
  StorageJob,
} from '../../queue/storage/storage-queue.constants';
import { RemoveFileJobData } from '../../queue/storage/storage-queue.service';
import { StorageService } from '../storage.service';

@Processor(STORAGE_QUEUE)
export class StorageQueueProcessor extends WorkerHost {
  constructor(private readonly storage: StorageService) {
    super();
  }

  async process(
    job: Job<RemoveFileJobData, boolean, StorageJob>,
  ): Promise<boolean> {
    switch (job.name) {
      case StorageJob.Delete:
        return this.storage.deleteFiles(job.data.paths);
      default:
        throw new Error(`Unknown job "${job.name}" on "${STORAGE_QUEUE}"`);
    }
  }
}
