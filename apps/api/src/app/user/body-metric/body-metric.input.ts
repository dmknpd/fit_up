import { Field, Float, InputType } from '@nestjs/graphql';
import { IsOptional, IsInt, Min, Max } from 'class-validator';

@InputType()
export class CreateBodyMetricInput {
  @Field()
  @IsInt()
  @Min(1)
  @Max(300)
  weightKg!: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @Min(1)
  @Max(100)
  waistCm?: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @Min(1)
  @Max(100)
  neckCm?: number;

  @Field(() => Float, { nullable: true })
  @IsOptional()
  @Min(1)
  @Max(200)
  hipCm?: number;
}
