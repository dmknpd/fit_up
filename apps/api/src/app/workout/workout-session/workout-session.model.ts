import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';
import { WorkoutSessionStatus } from '../../prisma/generated/enums';
import { WorkoutPlan } from '../workout-plan/workout-plan.model';
import { WorkoutSessionLog } from './workout-session-log/workout-session-log.model';

registerEnumType(WorkoutSessionStatus, { name: 'WorkoutSessionStatus' });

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

  @Field(() => WorkoutSessionStatus)
  status!: WorkoutSessionStatus;

  @Field(() => Int)
  xpAwarded!: number;

  @Field(() => [WorkoutSessionLog])
  logs!: WorkoutSessionLog[];
}

@ObjectType()
export class ActiveWorkoutSession extends WorkoutSession {
  @Field(() => Int)
  xpProgress!: number;
}

@ObjectType()
export class WorkoutSessionsPage {
  @Field(() => [WorkoutSession])
  items!: WorkoutSession[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
