import { Field, ID, ObjectType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';
import { WorkoutPlanExercise } from './workout-plan-exercise/workout-plan-exercise.model';

@ObjectType()
export class WorkoutPlan {
  @Field(() => ID)
  id!: string;

  @Field()
  slug!: string;

  @Field()
  title!: string;

  @Field({ nullable: true })
  description?: string;

  @Field({ nullable: true })
  imagePath?: string;

  @Field()
  xpReward!: number;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => [WorkoutPlanExercise])
  exercises!: WorkoutPlanExercise[];
}

@ObjectType()
export class WorkoutPlansPage {
  @Field(() => [WorkoutPlan])
  items!: WorkoutPlan[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
