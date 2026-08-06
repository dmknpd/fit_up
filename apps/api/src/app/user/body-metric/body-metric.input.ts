import { Field, InputType } from '@nestjs/graphql';
import { IsInt, Min, Max } from 'class-validator';

@InputType()
export class CreateBodyMetricInput {
  @Field()
  @IsInt()
  @Min(1)
  @Max(300)
  weightKg!: number;
}
