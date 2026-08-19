import { Field, ID, InputType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Trim } from '../../../common/transform/string.transform';

@InputType()
export class CreateWorkoutPlanInput {
  @Field()
  @IsString()
  @Trim()
  title!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  description?: string;

  @Field()
  @IsInt()
  @Min(0)
  xpReward!: number;
}

@InputType()
export class UpdateWorkoutPlanInput {
  @Field(() => ID)
  id!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  xpReward?: number;
}
