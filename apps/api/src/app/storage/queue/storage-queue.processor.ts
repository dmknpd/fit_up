import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { REMOVE_FILE_JOB, STORAGE_QUEUE } from './storage-queue.constants';
import { StorageService } from '../storage.service';

interface RemoveFileJobData {
  paths: string[];
}

@Processor(STORAGE_QUEUE)
export class StorageQueueProcessor extends WorkerHost {
  constructor(private readonly storage: StorageService) {
    super();
  }

  async process(job: Job<RemoveFileJobData>): Promise<boolean> {
    switch (job.name) {
      case REMOVE_FILE_JOB:
        return this.storage.removeFiles(job.data.paths);
      default:
        throw new Error(`Unknown job "${job.name}" on "${STORAGE_QUEUE}"`);
    }
  }
}
