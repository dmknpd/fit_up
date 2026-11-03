import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Location {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  slug!: string;

  @Field(() => String, { nullable: true })
  description!: string | null;

  @Field(() => Float)
  positionX!: number;

  @Field(() => Float)
  positionY!: number;

  @Field(() => Float)
  positionZ!: number;

  @Field(() => Int)
  baseDuration!: number;

  @Field(() => Int)
  baseReward!: number;

  @Field(() => Int)
  requiredLevel!: number;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => Date, { nullable: true })
  deletedAt!: Date | null;
}
