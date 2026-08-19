import { Field, ID, InputType } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class StartWorkoutSessionInput {
  @Field()
  @IsUUID()
  workoutPlanId!: string;
}

@InputType()
export class EndWorkoutSessionInput {
  @Field(() => ID)
  @IsUUID()
  id!: string;
}
