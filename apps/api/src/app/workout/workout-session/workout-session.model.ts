import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';
import { WorkoutPlan } from '../workout-plan/workout-plan.model';
import { WorkoutSessionLog } from './workout-session-log/workout-session-log.model';

@ObjectType()
export class WorkoutSession {
  @Field(() => ID)
  id!: string;

  @Field()
  userId!: string;

  @Field()
  workoutPlanId!: string;

  @Field(() => WorkoutPlan)
  workoutPlan!: WorkoutPlan;

  @Field()
  startedAt!: Date;

  @Field(() => Date, { nullable: true })
  endedAt!: Date | null;

  @Field(() => Int)
  xpAwarded!: number;

  @Field(() => Int)
  xpProgress!: number;

  @Field(() => [WorkoutSessionLog])
  logs!: WorkoutSessionLog[];
}

@ObjectType()
export class WorkoutSessionsPage {
  @Field(() => [WorkoutSession])
  items!: WorkoutSession[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
