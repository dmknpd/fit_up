import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import type {
  CheckoutSessionResult,
  CoinPackCheckoutParams,
  ProviderCheckout,
} from '../payment.types';
import { toMinorUnits } from '../payment.utils';
import { CHECKOUT_EVENT_OUTCOMES, STRIPE_CLIENT } from './stripe.constants';

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);

  constructor(
    @Inject(STRIPE_CLIENT) readonly client: Stripe,
    private readonly configService: ConfigService,
  ) {}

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

  private constructWebhookEvent(
    payload: Buffer,
    signature: string,
  ): Stripe.Event {
    const secret = this.configService.getOrThrow<string>(
      'STRIPE_WEBHOOK_SECRET',
    );

    try {
      return this.client.webhooks.constructEvent(payload, signature, secret);
    } catch (error) {
      if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
        this.logger.warn(`Rejected Stripe webhook: ${error.message}`);

        throw new BadRequestException('Invalid Stripe signature');
      }

      throw error;
    }
  }

  parseWebhookEvent(
    payload: Buffer,
    signature: string,
  ): CheckoutSessionResult | null {
    const event = this.constructWebhookEvent(payload, signature);

    return this.parseCheckoutEvent(event);
  }

  private parseCheckoutEvent(
    event: Stripe.Event,
  ): CheckoutSessionResult | null {
    const outcome =
      CHECKOUT_EVENT_OUTCOMES[
        event.type as keyof typeof CHECKOUT_EVENT_OUTCOMES
      ];

    if (!outcome) {
      return null;
    }

    const session = event.data.object as Stripe.Checkout.Session;

    if (
      event.type === 'checkout.session.completed' &&
      session.payment_status === 'unpaid'
    ) {
      this.logger.log(
        `Stripe event "${event.id}": session "${session.id}" completed but unpaid, awaiting async payment`,
      );

      return null;
    }

    const paymentId =
      session.client_reference_id ?? session.metadata?.['paymentId'];

    if (!paymentId) {
      this.logger.warn(
        `Skipping Stripe event "${event.id}" (${event.type}): no payment id`,
      );

      return null;
    }

    return {
      paymentId,
      providerPaymentId:
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : null,
      outcome,
      amountTotal: session.amount_total,
      currency: session.currency,
    };
  }
}
