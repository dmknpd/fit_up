import { Field, InputType } from '@nestjs/graphql';
import { IsString, MinLength, MaxLength } from 'class-validator';

@InputType()
export class CreateExerciseTypeInput {
  @Field()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;
}
