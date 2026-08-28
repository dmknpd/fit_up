import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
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

  @Field({ nullable: true })
  endedAt?: Date;

  @Field(() => Int)
  xpAwarded!: number;

  @Field(() => Int)
  xpProgress!: number;

  @Field(() => [WorkoutSessionLog])
  logs!: WorkoutSessionLog[];
}
