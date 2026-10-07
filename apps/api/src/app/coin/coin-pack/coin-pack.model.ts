import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CoinPack {
  @Field(() => ID)
  id!: string;

  @Field()
  name!: string;

  @Field()
  imgPath!: string;

  @Field(() => Int)
  coins!: number;

  @Field(() => Int)
  price!: number;

  @Field()
  currency!: string;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => Date, { nullable: true })
  deletedAt!: Date | null;
}
