import { Field, Float, InputType } from '@nestjs/graphql';
import { Transform } from 'class-transformer';
import { IsNumber, Min, Max, IsOptional, IsDate } from 'class-validator';

@InputType()
export class CreateBodyMetricInput {
  @Field(() => Float)
  @IsNumber()
  @Min(1)
  @Max(300)
  weightKg!: number;

  @Field({ nullable: true })
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  createdAt?: Date;
}

@InputType()
export class BodyMetricFilter {
  @Field({ nullable: true })
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  from?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @Transform(({ value }) => new Date(value))
  @IsDate()
  to?: Date;
}
