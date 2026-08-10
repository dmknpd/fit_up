import { Field, Float, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class BodyMetric {
  @Field()
  id!: string;

  @Field()
  weightKg!: number;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class BodyMetricData {
  @Field()
  id!: string;

  @Field()
  weightKg!: number;

  @Field(() => Float)
  bmi!: number;

  @Field(() => Float)
  bodyFatPercent!: number;

  @Field()
  createdAt!: Date;
}
