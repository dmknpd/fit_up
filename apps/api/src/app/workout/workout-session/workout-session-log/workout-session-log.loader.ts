import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { WorkoutSessionLog } from './workout-session-log.model';
import { WorkoutSessionLogService } from './workout-session-log.service';

@Injectable()
export class WorkoutSessionLogsLoader {
  constructor(private readonly service: WorkoutSessionLogService) {}

  create(): DataLoader<string, WorkoutSessionLog[]> {
    return new DataLoader(async (ids: readonly string[]) => {
      const logsBySession = await this.service.findManyBySessionIds(ids);

      return ids.map((id) => logsBySession.get(id) ?? []);
    });
  }
}
