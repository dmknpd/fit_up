import { UseGuards } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { PaginationArgs } from '../../common/graphql/pagination.args';
import { CurrentUser } from '../auth/current-user.decorator';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { Payment, PaymentsPage } from './payment.model';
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
}
