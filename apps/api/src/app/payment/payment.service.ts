import { Injectable } from '@nestjs/common';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';

@Injectable()
export class PaymentService {
  constructor(
    protected readonly coinTransactionService: CoinTransactionService,
  ) {}
}
