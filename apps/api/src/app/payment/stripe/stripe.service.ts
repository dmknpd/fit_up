import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import type {
  CheckoutWebhookEvent,
  CoinPackCheckoutParams,
  PaymentWebhookEvent,
  ProviderCheckout,
  RefundWebhookEvent,
} from '../payment.types';
import { toMinorUnits } from '../payment.utils';
import type {
  StripeCheckoutEvent,
  StripeRefundEvent,
} from './stripe.constants';
import {
  CHECKOUT_EVENT_OUTCOMES,
  isCheckoutEvent,
  isRefundEvent,
  STRIPE_CLIENT,
} from './stripe.constants';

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

      return { checkoutUrl: session.url };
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
  ): PaymentWebhookEvent | null {
    const event = this.constructWebhookEvent(payload, signature);

    if (isCheckoutEvent(event)) {
      return this.parseCheckoutEvent(event);
    }

    if (isRefundEvent(event)) {
      return this.parseRefundEvent(event);
    }

    this.logger.debug(
      `Ignoring unhandled Stripe event "${event.id}" (${event.type})`,
    );

    return null;
  }

  private parseCheckoutEvent(
    event: StripeCheckoutEvent,
  ): CheckoutWebhookEvent | null {
    const outcome = CHECKOUT_EVENT_OUTCOMES[event.type];
    const session = event.data.object;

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
      kind: 'checkout',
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

  private parseRefundEvent(
    event: StripeRefundEvent,
  ): RefundWebhookEvent | null {
    const charge = event.data.object;

    if (!charge.refunded) {
      this.logger.log(
        `Stripe event "${event.id}": charge "${charge.id}" is only partially refunded, ignoring`,
      );

      return null;
    }

    const providerPaymentId =
      typeof charge.payment_intent === 'string'
        ? charge.payment_intent
        : charge.payment_intent?.id;

    if (!providerPaymentId) {
      this.logger.warn(
        `Skipping Stripe event "${event.id}" (${event.type}): no payment intent`,
      );

      return null;
    }

    return { kind: 'refund', providerPaymentId };
  }
}
