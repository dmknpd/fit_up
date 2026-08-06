import { Field, InputType } from '@nestjs/graphql';
import { IsInt, Min, Max } from 'class-validator';
import { CreateProfileInput } from './profile/profile.input';

@InputType()
export class OnboardInput {
  @Field(() => CreateProfileInput)
  profile!: CreateProfileInput;

  @Field()
  @IsInt()
  @Min(1)
  @Max(500)
  weightKg!: number;
}
