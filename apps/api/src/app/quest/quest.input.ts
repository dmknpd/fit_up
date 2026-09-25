import { Field, ID, InputType, Int } from '@nestjs/graphql';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Trim } from '../../common/transform/string.transform';
import { QuestGoal, QuestType } from '../prisma/generated/enums';

@InputType()
export class CreateQuestInput {
  @Field()
  @IsString()
  @Trim()
  @MinLength(1)
  @MaxLength(100)
  title!: string;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  description?: string | null;

  @Field(() => QuestType)
  @IsEnum(QuestType)
  type!: QuestType;

  @Field(() => QuestGoal)
  @IsEnum(QuestGoal)
  goal!: QuestGoal;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  targetValue!: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  xpReward!: number;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID('4')
  workoutPlanId?: string | null;

  @Field(() => ID, { nullable: true })
  @IsOptional()
  @IsUUID('4')
  exerciseId?: string | null;
}

@InputType()
export class UpdateQuestInput extends CreateQuestInput {
  @Field(() => ID)
  @IsUUID('4')
  id!: string;
}
