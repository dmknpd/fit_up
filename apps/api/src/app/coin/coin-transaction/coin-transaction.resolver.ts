import { UseGuards } from '@nestjs/common';
import { Args, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import {
  CoinTransaction,
  CoinTransactionsPage,
} from './coin-transaction.model';
import { CoinTransactionService } from './coin-transaction.service';

@Resolver(() => CoinTransaction)
@UseGuards(GqlAuthGuard)
export class CoinTransactionResolver {
  constructor(
    private readonly coinTransactionService: CoinTransactionService,
  ) {}

  @Query(() => CoinTransactionsPage)
  myCoinTransactions(
    @CurrentUser('id') userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.coinTransactionService.findPaginated(userId, pagination);
  }
}
