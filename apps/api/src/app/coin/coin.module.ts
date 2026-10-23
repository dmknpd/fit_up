import { Module } from '@nestjs/common';
import { CoinPackResolver } from './coin-pack/coin-pack.resolver';
import { CoinPackService } from './coin-pack/coin-pack.service';
import { CoinTransactionResolver } from './coin-transaction/coin-transaction.resolver';
import { CoinTransactionService } from './coin-transaction/coin-transaction.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [UserModule],
  providers: [
    CoinPackResolver,
    CoinPackService,
    CoinTransactionResolver,
    CoinTransactionService,
  ],
  exports: [CoinTransactionService, CoinPackService],
})
export class CoinModule {}
