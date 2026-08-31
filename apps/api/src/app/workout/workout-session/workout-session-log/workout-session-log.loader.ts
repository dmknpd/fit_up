import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { WorkoutSessionLog } from './workout-session-log.model';
import { WorkoutSessionLogService } from './workout-session-log.service';

@Injectable()
export class WorkoutSessionLogsLoader {
  constructor(private readonly service: WorkoutSessionLogService) {}

  create(): DataLoader<string, WorkoutSessionLog[]> {
    return new DataLoader(async (ids: readonly string[]) => {
      const logs = await this.service.findManyBySessionIds(ids);

      const logsBySession = new Map<string, WorkoutSessionLog[]>();

      for (const log of logs) {
        const serialized = {
          ...log,
          weight: log.weight ? log.weight.toNumber() : null,
        };

        const sessionLogs = logsBySession.get(log.workoutSessionId);
        if (sessionLogs) {
          sessionLogs.push(serialized);
        } else {
          logsBySession.set(log.workoutSessionId, [serialized]);
        }
      }

      return ids.map((id) => logsBySession.get(id) ?? []);
    });
  }
}
