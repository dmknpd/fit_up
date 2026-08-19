import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

@InputType()
export class LogWorkoutSessionInput {
  @Field()
  @IsUUID()
  workoutSessionId!: string;

  @Field()
  @IsUUID()
  exerciseId!: string;

  @Field()
  @IsInt()
  @Min(1)
  sets!: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  reps?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  durationSeconds?: number;
}
