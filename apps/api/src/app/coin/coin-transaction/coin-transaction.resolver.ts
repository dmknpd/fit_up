import { Resolver } from '@nestjs/graphql';
import { CoinTransaction } from './coin-transaction.model';
import { CoinTransactionService } from './coin-transaction.service';

@Resolver(() => CoinTransaction)
export class CoinTransactionResolver {
  constructor(
    protected readonly coinTransactionService: CoinTransactionService,
  ) {}
}
