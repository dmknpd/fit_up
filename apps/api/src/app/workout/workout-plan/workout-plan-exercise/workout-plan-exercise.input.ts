import { Field, InputType } from '@nestjs/graphql';
import { IsInt, IsOptional, IsUUID, Min, ValidateIf } from 'class-validator';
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
  @IsXor('targetDurationSeconds')
  @IsInt()
  @Min(1)
  targetReps?: number;

  @Field({ nullable: true })
  @IsXor('targetReps')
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
