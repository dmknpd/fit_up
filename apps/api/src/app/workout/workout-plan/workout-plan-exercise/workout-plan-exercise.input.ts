import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';
import { IsXor } from '../../../../common/decorators/is-xor.decorator';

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
  @IsInt()
  @Min(1)
  @IsXor('targetDurationSeconds')
  targetReps?: number;

  @Field({ nullable: true })
  @IsInt()
  @Min(10)
  @IsXor('targetReps')
  targetDurationSeconds?: number;

  @Field({ nullable: true })
  @IsOptional()
  @IsInt()
  restSeconds?: number;

  @Field()
  @IsInt()
  orderIndex!: number;
}
