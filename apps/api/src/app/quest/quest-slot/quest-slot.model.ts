import { Field, ID, ObjectType } from '@nestjs/graphql';
import { QuestType } from '../../prisma/generated/enums';

@ObjectType()
export class QuestSlot {
  @Field(() => ID)
  id!: string;

  @Field(() => QuestType)
  type!: QuestType;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => Date, { nullable: true })
  deletedAt!: Date | null;
}
