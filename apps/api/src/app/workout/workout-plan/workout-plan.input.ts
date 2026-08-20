import { Field, ID, InputType } from '@nestjs/graphql';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LowerCase, Trim } from '../../../common/transform/string.transform';
import { CreateWorkoutPlanExerciseInput } from './workout-plan-exercise/workout-plan-exercise.input';

@InputType()
export class CreateWorkoutPlanInput {
  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  title!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imagePath?: string;

  @Field()
  @IsInt()
  @Min(0)
  xpReward!: number;

  @Field(() => [CreateWorkoutPlanExerciseInput])
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateWorkoutPlanExerciseInput)
  exercises!: CreateWorkoutPlanExerciseInput[];
}

@InputType()
export class UpdateWorkoutPlanInput {
  @Field(() => ID)
  @IsString()
  @IsUUID()
  id!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  @LowerCase()
  title?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  description?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  imagePath?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  xpReward?: number;

  @Field(() => [CreateWorkoutPlanExerciseInput], { nullable: true })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateWorkoutPlanExerciseInput)
  exercises?: CreateWorkoutPlanExerciseInput[];
}
