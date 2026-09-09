import { Field, Float, InputType } from '@nestjs/graphql';
import { IsInt, IsNumber, IsOptional, IsUUID, Min } from 'class-validator';

@InputType()
export class LogWorkoutSetInput {
  @Field()
  @IsUUID()
  workoutSessionId!: string;

  @Field()
  @IsUUID()
  exerciseId!: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  reps?: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationSeconds?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  restSeconds?: number;
}

@InputType()
export class ExerciseLastMetricsInput {
  @Field()
  @IsUUID()
  workoutPlanId!: string;

  @Field()
  @IsUUID()
  exerciseId!: string;
}
