import { Module } from '@nestjs/common';
import { CoinModule } from '../coin/coin.module';
import { PaymentResolver } from './payment.resolver';
import { PaymentService } from './payment.service';
import { StripeModule } from './stripe/stripe.module';

@Module({
  imports: [CoinModule, StripeModule],
  providers: [PaymentResolver, PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}
