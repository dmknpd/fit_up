import { Field, Float, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class UserBodyMetric {
  @Field()
  id!: string;

  @Field()
  weightKg!: number;

  @Field(() => Float, { nullable: true })
  waistCm?: number;

  @Field(() => Float, { nullable: true })
  neckCm?: number;

  @Field(() => Float, { nullable: true })
  hipCm?: number;

  @Field(() => Float, { nullable: true })
  bodyFatPercent?: number;

  @Field()
  createdAt!: Date;
}
