import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

@InputType()
export class CreateWorkoutPlanExerciseInput {
  @Field()
  @IsUUID()
  exerciseId!: string;

  @Field()
  @IsInt()
  @Min(1)
  targetSets!: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(1)
  targetReps?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  @Min(10)
  targetDurationSeconds?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  restSeconds?: number;

  @Field()
  @IsInt()
  orderIndex!: number;
}
