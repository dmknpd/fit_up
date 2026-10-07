import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { GqlAdminGuard } from '../../auth/gql-admin.guard';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { CoinPack, CoinPacksPage } from './coin-pack.model';
import { CreateCoinPackInput, UpdateCoinPackInput } from './coin-pack.input';
import { CoinPackService } from './coin-pack.service';

@Resolver(() => CoinPack)
@UseGuards(GqlAuthGuard)
export class CoinPackResolver {
  constructor(private readonly coinPackService: CoinPackService) {}

  @Query(() => CoinPacksPage)
  coinPacks(@Args() pagination: PaginationArgs) {
    return this.coinPackService.findPaginated(pagination);
  }

  @Mutation(() => CoinPack)
  @UseGuards(GqlAdminGuard)
  createCoinPack(@Args('input') input: CreateCoinPackInput) {
    return this.coinPackService.create(input);
  }

  @Mutation(() => CoinPack)
  @UseGuards(GqlAdminGuard)
  deleteCoinPack(@Args('id') id: string) {
    return this.coinPackService.delete(id);
  }

  @Mutation(() => CoinPack)
  @UseGuards(GqlAdminGuard)
  updateCoinPack(@Args('input') input: UpdateCoinPackInput) {
    return this.coinPackService.update(input);
  }
}
