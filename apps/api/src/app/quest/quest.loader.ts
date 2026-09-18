import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { Quest } from './quest.model';
import { QuestService } from './quest.service';

@Injectable()
export class QuestLoader {
  constructor(private readonly service: QuestService) {}

  create(): DataLoader<string, Quest | null> {
    return new DataLoader(async (ids: readonly string[]) => {
      const quests = await this.service.findManyByIds(ids);

      const questsById = new Map(quests.map((quest) => [quest.id, quest]));

      return ids.map((id) => questsById.get(id) ?? null);
    });
  }
}
