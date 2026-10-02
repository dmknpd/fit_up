import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import { QUEST_QUEUE, QuestJob } from './quest-queue.constants';

export interface QuestJobData {
  userId: string;
}

@Injectable()
export class QuestQueueService {
  private readonly logger = new Logger(QuestQueueService.name);

  constructor(
    @InjectQueue(QUEST_QUEUE)
    private readonly queue: Queue<QuestJobData, void, QuestJob>,
  ) {}

  async refill(userId: string): Promise<void> {
    await this.enqueue(QuestJob.Refill, { userId });
  }

  async complete(userId: string): Promise<void> {
    await this.enqueue(QuestJob.Complete, { userId });
  }

  private async enqueue(name: QuestJob, data: QuestJobData): Promise<void> {
    try {
      await this.queue.add(name, data);
    } catch (error) {
      this.logger.warn(
        `Failed to enqueue "${name}" for user ${data.userId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
