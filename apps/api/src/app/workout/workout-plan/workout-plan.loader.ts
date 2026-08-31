import DataLoader from 'dataloader';
import { Injectable } from '@nestjs/common';
import { WorkoutPlan } from './workout-plan.model';
import { WorkoutPlanService } from './workout-plan.service';

@Injectable()
export class WorkoutPlanLoader {
  constructor(private readonly service: WorkoutPlanService) {}

  create(): DataLoader<string, WorkoutPlan | null> {
    return new DataLoader(async (ids: readonly string[]) => {
      const plans = await this.service.findManyByIds(ids);

      const plansById = new Map(plans.map((plan) => [plan.id, plan]));

      return ids.map((id) => (plansById.get(id) ?? null) as WorkoutPlan | null);
    });
  }
}
