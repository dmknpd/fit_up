import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { QUEST_QUEUE, QuestJob } from '../../queue/quest/quest-queue.constants';
import { QuestJobData } from '../../queue/quest/quest-queue.service';
import { UserQuestService } from '../user-quest/user-quest.service';

@Processor(QUEST_QUEUE)
export class QuestQueueProcessor extends WorkerHost {
  constructor(private readonly userQuestService: UserQuestService) {
    super();
  }

  async process(job: Job<QuestJobData, void, QuestJob>): Promise<void> {
    switch (job.name) {
      case QuestJob.Refill:
        return this.userQuestService.refillQuestSlots(job.data.userId);
      case QuestJob.Complete:
        return this.userQuestService.completeQuests(job.data.userId);
      default:
        throw new Error(`Unknown job "${job.name}" on "${QUEST_QUEUE}"`);
    }
  }
}
