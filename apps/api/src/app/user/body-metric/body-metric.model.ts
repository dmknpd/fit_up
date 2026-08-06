import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class BodyMetric {
  @Field()
  id!: string;

  @Field()
  weightKg!: number;

  @Field()
  createdAt!: Date;
}
