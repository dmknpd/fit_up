import { Inject, Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import type {
  CoinPackCheckoutParams,
  ProviderCheckout,
} from '../payment.types';
import { STRIPE_CLIENT } from './stripe.constants';

// CoinPack.price is stored in major currency units, Stripe expects minor units.
const toMinorUnits = (price: number) => price * 100;

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);

  constructor(@Inject(STRIPE_CLIENT) readonly client: Stripe) {}

  async createCoinPackCheckout(
    params: CoinPackCheckoutParams,
  ): Promise<ProviderCheckout> {
    try {
      const session = await this.client.checkout.sessions.create(
        {
          mode: 'payment',
          client_reference_id: params.paymentId,
          integration_identifier: 'coin-pack-checkout',
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: params.currency.toLowerCase(),
                unit_amount: toMinorUnits(params.price),
                product_data: {
                  name: params.name,
                  description: `${params.coins} coins`,
                  metadata: { coinPackId: params.coinPackId },
                },
              },
            },
          ],
          metadata: {
            paymentId: params.paymentId,
            coinPackId: params.coinPackId,
          },
          success_url: params.successUrl,
          cancel_url: params.cancelUrl,
        },
        { idempotencyKey: `payment:${params.paymentId}:checkout` },
      );

      if (!session.url) {
        throw new Error(
          `Stripe returned no checkout url for payment "${params.paymentId}"`,
        );
      }

      return { providerPaymentId: session.id, checkoutUrl: session.url };
    } catch (error) {
      this.logger.error(
        `Failed to create Stripe checkout for payment "${params.paymentId}" (coin pack "${params.coinPackId}"): ${error instanceof Error ? error.message : String(error)}`,
      );

      throw error;
    }
  }
}
