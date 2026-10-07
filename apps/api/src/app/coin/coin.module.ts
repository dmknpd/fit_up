import { Module } from '@nestjs/common';
import { CoinPackResolver } from './coin-pack/coin-pack.resolver';
import { CoinPackService } from './coin-pack/coin-pack.service';
import { CoinTransactionResolver } from './coin-transaction/coin-transaction.resolver';
import { CoinTransactionService } from './coin-transaction/coin-transaction.service';

@Module({
  providers: [
    CoinPackResolver,
    CoinPackService,
    CoinTransactionResolver,
    CoinTransactionService,
  ],
  exports: [CoinTransactionService],
})
export class CoinModule {}
