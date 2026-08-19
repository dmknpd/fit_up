import { Field, ID, InputType } from '@nestjs/graphql';
import {
  IsString,
  IsOptional,
  IsUUID,
  MinLength,
  MaxLength,
} from 'class-validator';
import { LowerCase, Trim } from '../../common/transform/string.transform';

@InputType()
export class CreateExerciseInput {
  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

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
  @IsString()
  videoUrl?: string;

  @Field()
  @IsUUID()
  typeId!: string;

  @Field()
  @IsUUID()
  equipmentId!: string;

  @Field(() => [String])
  @IsUUID('4', { each: true })
  muscleGroupIds!: string[];
}

@InputType()
export class UpdateExerciseInput {
  @Field(() => ID)
  @IsString()
  @IsUUID('4')
  id!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name?: string;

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
  @IsString()
  videoUrl?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  typeId?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  equipmentId?: string;

  @Field(() => [String], { nullable: true })
  @IsOptional()
  @IsUUID('4', { each: true })
  muscleGroupIds?: string[];
}
