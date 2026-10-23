import { Inject, Injectable, Logger } from '@nestjs/common';
import Stripe from 'stripe';
import { STRIPE_CLIENT } from './stripe.constants';
import type { CoinPackStripeSource } from './stripe.types';

const toMinorUnits = (price: number) => price * 100;

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);

  constructor(@Inject(STRIPE_CLIENT) readonly client: Stripe) {}

  async createProductAndPriceForCoinPack(source: CoinPackStripeSource) {
    try {
      const product = await this.createProduct(
        {
          name: source.name,
          description: `${source.coins} coins`,
          metadata: { coinPackId: source.id },
          default_price_data: {
            currency: source.currency.toLowerCase(),
            unit_amount: toMinorUnits(source.price),
            metadata: { coinPackId: source.id },
          },
        },
        `coin-pack:${source.id}:product`,
      );

      const stripePriceId =
        typeof product.default_price === 'string'
          ? product.default_price
          : product.default_price?.id;

      if (!stripePriceId) {
        throw new Error(
          `Stripe returned no default price for coin pack "${source.id}"`,
        );
      }

      this.logger.log(
        `Created Stripe product "${product.id}" and price "${stripePriceId}" for coin pack "${source.id}"`,
      );

      return { stripeProductId: product.id, stripePriceId };
    } catch (error) {
      this.logger.error(
        `Failed to create Stripe product and price for coin pack "${source.id}": ${error instanceof Error ? error.message : String(error)}`,
      );

      throw error;
    }
  }

  async deactivateProductAndPrice(
    stripeProductId: string,
    stripePriceId: string,
  ) {
    await this.deactivatePrice(stripePriceId);
    await this.deactivateProduct(stripeProductId);
  }

  private createProduct(
    params: Stripe.ProductCreateParams,
    idempotencyKey: string,
  ) {
    return this.client.products.create(params, { idempotencyKey });
  }

  private deactivatePrice(stripePriceId: string) {
    return this.client.prices.update(stripePriceId, { active: false });
  }

  private deactivateProduct(stripeProductId: string) {
    return this.client.products.update(stripeProductId, { active: false });
  }
}
