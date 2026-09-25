import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';
import { QuestType } from '../../prisma/generated/enums';

@InputType()
export class CreateQuestSlotInput {
  @Field(() => QuestType)
  @IsEnum(QuestType)
  type!: QuestType;
}
