import { Field, ID, ObjectType } from '@nestjs/graphql';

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
}
