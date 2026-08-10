import { Field, InputType } from '@nestjs/graphql';
import { IsString, MinLength, MaxLength } from 'class-validator';

@InputType()
export class CreateMuscleGroupInput {
  @Field()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;
}
