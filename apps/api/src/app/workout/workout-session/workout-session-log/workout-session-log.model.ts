import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';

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

  @Field(() => Int, { nullable: true })
  reps!: number | null;

  @Field(() => Float, { nullable: true })
  weight!: number | null;

  @Field(() => Int, { nullable: true })
  durationSeconds!: number | null;

  @Field(() => Int, { nullable: true })
  restSeconds!: number | null;

  @Field()
  loggedAt!: Date;
}

@ObjectType()
export class ExerciseLastMetrics {
  @Field(() => Float, { nullable: true })
  weight!: number | null;

  @Field(() => Int, { nullable: true })
  reps!: number | null;

  @Field(() => Int, { nullable: true })
  durationSeconds!: number | null;
}
