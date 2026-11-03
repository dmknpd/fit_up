import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { STRIPE_CLIENT } from './stripe.constants';
import { StripeService } from './stripe.service';

@Module({
  providers: [
    {
      provide: STRIPE_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) =>
        new Stripe(configService.getOrThrow<string>('STRIPE_SECRET_KEY'), {
          apiVersion: '2026-09-30.endive',
          typescript: true,
        }),
    },
    StripeService,
  ],
  exports: [StripeService],
})
export class StripeModule {}
