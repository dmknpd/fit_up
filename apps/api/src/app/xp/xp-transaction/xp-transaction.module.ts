import { Module } from '@nestjs/common';
import { XpTransactionService } from './xp-transaction.service';

@Module({
  providers: [XpTransactionService],
  exports: [XpTransactionService],
})
export class XpTransactionModule {}
