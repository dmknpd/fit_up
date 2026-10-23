import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { Pagination } from '../../common/graphql/pagination.model';
import { CoinPack } from '../coin/coin-pack/coin-pack.model';
import { PaymentProvider, PaymentStatus } from '../prisma/generated/enums';

registerEnumType(PaymentProvider, { name: 'PaymentProvider' });
registerEnumType(PaymentStatus, { name: 'PaymentStatus' });

@ObjectType()
export class Payment {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  userId!: string;

  @Field(() => ID)
  coinPackId!: string;

  @Field(() => PaymentProvider)
  provider!: PaymentProvider;

  @Field(() => PaymentStatus)
  status!: PaymentStatus;

  @Field(() => String, { nullable: true })
  providerPaymentId!: string | null;

  @Field(() => String, { nullable: true })
  checkoutUrl!: string | null;

  @Field(() => Date, { nullable: true })
  paidAt!: Date | null;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;

  @Field(() => CoinPack)
  coinPack!: CoinPack;
}

@ObjectType()
export class PaymentsPage {
  @Field(() => [Payment])
  items!: Payment[];

  @Field(() => Pagination)
  pagination!: Pagination;
}

@ObjectType()
export class CoinPackCheckout {
  @Field(() => ID)
  paymentId!: string;

  @Field()
  checkoutUrl!: string;
}
