import { IsNumber, Max, Min } from 'class-validator';
import { Field, Float, InputType } from '@nestjs/graphql';
import { CreateProfileInput } from './profile/profile.input';

@InputType()
export class OnboardInput extends CreateProfileInput {
  @Field(() => Float)
  @IsNumber()
  @Min(1)
  @Max(300)
  weightKg!: number;
}
