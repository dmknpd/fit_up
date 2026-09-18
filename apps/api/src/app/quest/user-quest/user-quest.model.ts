import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserQuest {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => ID)
  questId!: string;

  @Field(() => ID)
  slotId!: string;

  @Field()
  assignedAt!: Date;

  @Field()
  expiresAt!: Date;

  @Field(() => Date, { nullable: true })
  completedAt!: Date | null;

  @Field(() => Int)
  xpAwarded!: number;
}
