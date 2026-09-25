import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { QuestGoal, QuestType } from '../prisma/generated/enums';

registerEnumType(QuestType, { name: 'QuestType' });
registerEnumType(QuestGoal, { name: 'QuestGoal' });

@ObjectType()
export class Quest {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  slug!: string;

  @Field(() => String, { nullable: true })
  description!: string | null;

  @Field(() => QuestType)
  type!: QuestType;

  @Field(() => QuestGoal)
  goal!: QuestGoal;

  @Field(() => Int)
  targetValue!: number;

  @Field(() => Int)
  xpReward!: number;

  @Field(() => ID, { nullable: true })
  workoutPlanId!: string | null;

  @Field(() => ID, { nullable: true })
  exerciseId!: string | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => Date, { nullable: true })
  deletedAt!: Date | null;
}
