import { Field, ID, ObjectType } from '@nestjs/graphql';
import { WorkoutPlanExercise } from './workout-plan-exercise/workout-plan-exercise.model';

@ObjectType()
export class WorkoutPlan {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field()
  xpReward!: number;

  @Field()
  createdAt!: Date;

  @Field(() => [WorkoutPlanExercise])
  exercises!: WorkoutPlanExercise[];
}
