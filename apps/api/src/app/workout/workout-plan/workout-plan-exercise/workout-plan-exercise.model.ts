import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import { Exercise } from '../../../exercises/exercises.model';

@ObjectType()
export class WorkoutPlanExercise {
  @Field(() => ID)
  id!: string;

  @Field()
  workoutPlanId!: string;

  @Field(() => Exercise)
  exercise!: Exercise;

  @Field()
  targetSets!: number;

  @Field(() => Int, { nullable: true })
  targetReps!: number | null;

  @Field(() => Int, { nullable: true })
  targetDurationSeconds!: number | null;

  @Field(() => Int, { nullable: true })
  restSeconds!: number | null;

  @Field(() => Float, { nullable: true })
  lastWeight?: number | null;

  @Field()
  orderIndex!: number;
}
