import { Field, InputType } from '@nestjs/graphql';
import { IsNumber, Min, Max } from 'class-validator';
import { CreateProfileInput } from './profile/profile.input';

@InputType()
export class OnboardInput extends CreateProfileInput {
  @Field()
  @IsNumber()
  @Min(1)
  @Max(500)
  weightKg!: number;
}
