import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class WorkoutSessionLog {
  @Field(() => ID)
  id!: string;

  @Field()
  workoutSessionId!: string;

  @Field()
  exerciseId!: string;

  @Field()
  setNumber!: number;

  @Field({ nullable: true })
  reps?: number;

  @Field({ nullable: true })
  weight?: number;

  @Field({ nullable: true })
  durationSeconds?: number;

  @Field({ nullable: true })
  restSeconds?: number;

  @Field()
  loggedAt!: Date;
}
