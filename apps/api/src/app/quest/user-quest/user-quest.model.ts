import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { Quest } from '../quest.model';

@ObjectType()
export class UserQuest {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => Quest)
  quest!: Quest;

  @Field()
  assignedAt!: Date;

  @Field()
  expiresAt!: Date;

  @Field(() => Date, { nullable: true })
  completedAt!: Date | null;

  @Field(() => Int)
  xpAwarded!: number;

  @Field(() => Int)
  progress!: number;
}
