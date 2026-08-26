import { Field, ID, ObjectType } from '@nestjs/graphql';
import { WorkoutSessionLog } from './workout-session-log/workout-session-log.model';

@ObjectType()
export class WorkoutSession {
  @Field(() => ID)
  id!: string;

  @Field()
  userId!: string;

  @Field()
  workoutPlanId!: string;

  @Field()
  startedAt!: Date;

  @Field({ nullable: true })
  endedAt?: Date;

  @Field()
  xpAwarded!: number;

  @Field(() => [WorkoutSessionLog])
  logs!: WorkoutSessionLog[];
}
