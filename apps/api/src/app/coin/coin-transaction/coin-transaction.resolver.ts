import { UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CurrentUser } from '../../auth/current-user.decorator';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { CoinAdjustmentService } from '../coin-adjustment/coin-adjustment.service';
import { AdjustUserCoinsInput } from './coin-transaction.input';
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
    private readonly coinAdjustmentService: CoinAdjustmentService,
  ) {}

  @Query(() => CoinTransactionsPage)
  myCoinTransactions(
    @CurrentUser('id') userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.coinTransactionService.findPaginated(userId, pagination);
  }

  @Query(() => CoinTransactionsPage)
  @UseGuards(GqlAdminGuard)
  userCoinTransactions(
    @Args('userId', { type: () => ID }) userId: string,
    @Args() pagination: PaginationArgs,
  ) {
    return this.coinTransactionService.findPaginated(userId, pagination);
  }

  @Mutation(() => CoinTransaction)
  @UseGuards(GqlAdminGuard)
  adjustUserCoins(
    @CurrentUser('id') adminId: string,
    @Args('input') input: AdjustUserCoinsInput,
  ) {
    return this.coinAdjustmentService.adjust(adminId, input);
  }
}
