import { Type } from 'class-transformer';
import { IsNumber, Max, Min, ValidateNested } from 'class-validator';
import { Field, Float, InputType } from '@nestjs/graphql';
import { CreateCharacterInput } from '../character/character.input';
import { CreateProfileInput } from './profile/profile.input';

@InputType()
export class OnboardInput extends CreateProfileInput {
  @Field(() => Float)
  @IsNumber()
  @Min(1)
  @Max(300)
  weightKg!: number;

  @Field(() => CreateCharacterInput)
  @ValidateNested()
  @Type(() => CreateCharacterInput)
  character!: CreateCharacterInput;
}
