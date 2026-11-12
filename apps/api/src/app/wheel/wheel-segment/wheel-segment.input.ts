import { Field, ID, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

@InputType()
export class CreateWheelSegmentInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  amount!: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  weight!: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  orderIndex?: number | null;
}

@InputType()
export class UpdateWheelSegmentInput {
  @Field(() => ID)
  @IsUUID('4')
  id!: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  amount!: number;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  weight!: number;

  @Field(() => Int)
  @IsInt()
  @Min(0)
  orderIndex!: number;
}
