import { Field, ID, InputType } from '@nestjs/graphql';
import { IsString, IsUUID, MinLength, MaxLength } from 'class-validator';
import { LowerCase, Trim } from '../../../common/transform/string.transform';

@InputType()
export class CreateExerciseTypeInput {
  @Field()
  @IsString()
  @Trim()
  @LowerCase()
  @MinLength(1)
  @MaxLength(100)
  name!: string;
}

@InputType()
export class UpdateExerciseTypeInput extends CreateExerciseTypeInput {
  @Field(() => ID)
  @IsString()
  @IsUUID('4')
  id!: string;
}
