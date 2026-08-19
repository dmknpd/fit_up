import { Field, ID, ObjectType } from '@nestjs/graphql';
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

  @Field({ nullable: true })
  targetReps?: number;

  @Field({ nullable: true })
  targetDurationSeconds?: number;

  @Field({ nullable: true })
  restSeconds?: number;

  @Field()
  orderIndex!: number;
}
