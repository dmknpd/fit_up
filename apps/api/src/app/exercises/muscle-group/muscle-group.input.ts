import { Field, InputType } from '@nestjs/graphql';
import { IsString, IsUUID, MinLength, MaxLength } from 'class-validator';
import { LowerCase, Trim } from '../../../common/transform/string.transform';

@InputType()
export class CreateMuscleGroupInput {
  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;
}

@InputType()
export class UpdateMuscleGroupInput {
  @Field()
  @IsString()
  @IsUUID('4')
  id!: string;

  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;
}
