import { Field, InputType } from '@nestjs/graphql';
import { IsString, MinLength, MaxLength } from 'class-validator';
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
