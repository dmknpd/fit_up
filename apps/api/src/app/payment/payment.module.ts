import { Module } from '@nestjs/common';
import { CoinModule } from '../coin/coin.module';
import { StripeModule } from '../stripe/stripe.module';
import { PaymentResolver } from './payment.resolver';
import { PaymentService } from './payment.service';

@Module({
  imports: [CoinModule, StripeModule],
  providers: [PaymentResolver, PaymentService],
  exports: [PaymentService],
})
export class PaymentModule {}
