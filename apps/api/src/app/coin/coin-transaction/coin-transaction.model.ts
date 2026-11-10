import { Field, ID, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Pagination } from '../../../common/graphql/pagination.model';
import { Expedition } from '../../campaign/expedition/expedition.model';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { Purchase } from '../../purchase/purchase.model';

registerEnumType(CoinTransactionType, { name: 'CoinTransactionType' });

@ObjectType()
export class CoinTransaction {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => Int)
  amount!: number;

  @Field(() => CoinTransactionType)
  type!: CoinTransactionType;

  @Field(() => ID, { nullable: true })
  paymentId!: string | null;

  @Field(() => String, { nullable: true })
  note!: string | null;

  @Field(() => Purchase, { nullable: true })
  purchase?: Purchase | null;

  @Field(() => Expedition, { nullable: true })
  expedition?: Expedition | null;

  @Field()
  createdAt!: Date;
}

@ObjectType()
export class CoinTransactionsPage {
  @Field(() => [CoinTransaction])
  items!: CoinTransaction[];

  @Field(() => Pagination)
  pagination!: Pagination;
}
