import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class WheelSegment {
  @Field()
  id!: string;

  @Field(() => Int)
  amount!: number;

  @Field(() => Int)
  weight!: number;

  @Field(() => Int)
  orderIndex!: number;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
