import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';
import { Currency } from '../../prisma/generated/enums';

registerEnumType(Currency, { name: 'Currency' });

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

  @Field(() => Currency)
  currency!: Currency;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => Date, { nullable: true })
  deletedAt!: Date | null;
}

@ObjectType()
export class CoinPacksPage {
  @Field(() => [CoinPack])
  items!: CoinPack[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
