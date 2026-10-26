import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { CreateCoinPackPaymentInput } from './payment.input';
import { CoinPackCheckout, Payment, PaymentsPage } from './payment.model';
import { PaymentService } from './payment.service';

@Resolver(() => Payment)
@UseGuards(GqlAuthGuard)
export class PaymentResolver {
  constructor(protected readonly paymentService: PaymentService) {}

  @Query(() => PaymentsPage)
  myPayments(
    @CurrentUser('id') userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.paymentService.findPaginated(userId, pagination);
  }

  @Query(() => Payment, { nullable: true })
  myPayment(
    @CurrentUser('id') userId: string,
    @Args('id', { type: () => ID }) id: string,
  ) {
    return this.paymentService.findByIdForUser(userId, id);
  }

  @Mutation(() => CoinPackCheckout)
  createCoinPackPayment(
    @CurrentUser('id') userId: string,
    @Args('input') input: CreateCoinPackPaymentInput,
  ) {
    return this.paymentService.createStripeCoinPackPayment(
      userId,
      input.coinPackId,
    );
  }
}
