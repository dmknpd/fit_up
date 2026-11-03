import type { ConfigService } from '@nestjs/config';
import { BadRequestException } from '@nestjs/common';
import Stripe from 'stripe';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { StripeService } from './stripe.service';

const checkoutSession = (
  overrides: Partial<Stripe.Checkout.Session> = {},
): Stripe.Checkout.Session =>
  ({
    id: 'cs_test_1',
    object: 'checkout.session',
    client_reference_id: 'payment-1',
    payment_intent: 'pi_test_1',
    payment_status: 'paid',
    amount_total: 500,
    currency: 'usd',
    metadata: {},
    ...overrides,
  }) as unknown as Stripe.Checkout.Session;

const charge = (overrides: Partial<Stripe.Charge> = {}): Stripe.Charge =>
  ({
    id: 'ch_test_1',
    object: 'charge',
    payment_intent: 'pi_test_1',
    refunded: true,
    ...overrides,
  }) as unknown as Stripe.Charge;

const stripeEvent = (type: string, object: unknown): Stripe.Event =>
  ({
    id: 'evt_1',
    object: 'event',
    type,
    data: { object },
  }) as unknown as Stripe.Event;

describe('StripeService', () => {
  let service: StripeService;

  const client = mockDeep<Stripe>();
  const configService = mockDeep<ConfigService>();

  const payload = Buffer.from('{}');

  const parse = (type: string, object: unknown) => {
    client.webhooks.constructEvent.mockReturnValue(stripeEvent(type, object));

    return service.parseWebhookEvent(payload, 'sig_1');
  };

  beforeEach(() => {
    mockReset(client);
    mockReset(configService);
    configService.getOrThrow.mockReturnValue('whsec_test');
    service = new StripeService(client, configService);
  });

  describe('parseWebhookEvent', () => {
    it('verifies the payload with the configured signing secret', () => {
      parse('checkout.session.completed', checkoutSession());

      expect(client.webhooks.constructEvent).toHaveBeenCalledWith(
        payload,
        'sig_1',
        'whsec_test',
      );
    });

    it('rejects a payload with an invalid signature', () => {
      client.webhooks.constructEvent.mockImplementation(() => {
        throw new Stripe.errors.StripeSignatureVerificationError(
          'sig_1',
          payload,
        );
      });

      expect(() => service.parseWebhookEvent(payload, 'sig_1')).toThrow(
        BadRequestException,
      );
    });

    it('propagates unexpected verification failures', () => {
      client.webhooks.constructEvent.mockImplementation(() => {
        throw new SyntaxError('Unexpected token');
      });

      expect(() => service.parseWebhookEvent(payload, 'sig_1')).toThrow(
        SyntaxError,
      );
    });

    it('fails when the signing secret is not configured', () => {
      configService.getOrThrow.mockImplementation(() => {
        throw new Error('STRIPE_WEBHOOK_SECRET is not set');
      });

      expect(() => service.parseWebhookEvent(payload, 'sig_1')).toThrow(
        'STRIPE_WEBHOOK_SECRET is not set',
      );
      expect(client.webhooks.constructEvent).not.toHaveBeenCalled();
    });

    it('maps a paid completed session to a succeeded checkout', () => {
      expect(parse('checkout.session.completed', checkoutSession())).toEqual({
        kind: 'checkout',
        paymentId: 'payment-1',
        providerPaymentId: 'pi_test_1',
        outcome: 'succeeded',
        amountTotal: 500,
        currency: 'usd',
      });
    });

    it('ignores a completed session that is still unpaid', () => {
      expect(
        parse(
          'checkout.session.completed',
          checkoutSession({ payment_status: 'unpaid' }),
        ),
      ).toBeNull();
    });

    it('maps an async payment success to a succeeded checkout', () => {
      expect(
        parse('checkout.session.async_payment_succeeded', checkoutSession()),
      ).toMatchObject({ outcome: 'succeeded' });
    });

    it('maps a failed async payment to a failed checkout', () => {
      expect(
        parse('checkout.session.async_payment_failed', checkoutSession()),
      ).toMatchObject({ outcome: 'failed' });
    });

    it('maps an expired session to an expired checkout', () => {
      expect(
        parse(
          'checkout.session.expired',
          checkoutSession({ payment_status: 'unpaid' }),
        ),
      ).toMatchObject({ outcome: 'expired' });
    });

    it('falls back to the metadata payment id', () => {
      expect(
        parse(
          'checkout.session.completed',
          checkoutSession({
            client_reference_id: null,
            metadata: { paymentId: 'payment-2' },
          }),
        ),
      ).toMatchObject({ paymentId: 'payment-2' });
    });

    it('skips sessions without a payment id', () => {
      expect(
        parse(
          'checkout.session.completed',
          checkoutSession({ client_reference_id: null, metadata: null }),
        ),
      ).toBeNull();
    });

    it('leaves the provider payment id empty for an expanded intent', () => {
      expect(
        parse(
          'checkout.session.completed',
          checkoutSession({
            payment_intent: { id: 'pi_test_1' } as Stripe.PaymentIntent,
          }),
        ),
      ).toMatchObject({ providerPaymentId: null });
    });

    it('ignores unrelated event types', () => {
      expect(parse('payment_intent.succeeded', {})).toBeNull();
    });

    it('ignores unrelated events even when they carry a session-like payload', () => {
      expect(parse('payment_intent.succeeded', checkoutSession())).toBeNull();
      expect(parse('customer.created', checkoutSession())).toBeNull();
    });
  });

  describe('parseWebhookEvent (refunds)', () => {
    it('maps a fully refunded charge to a refund', () => {
      expect(parse('charge.refunded', charge())).toEqual({
        kind: 'refund',
        providerPaymentId: 'pi_test_1',
      });
    });

    it('accepts an expanded payment intent', () => {
      expect(
        parse(
          'charge.refunded',
          charge({
            payment_intent: { id: 'pi_test_2' } as Stripe.PaymentIntent,
          }),
        ),
      ).toEqual({ kind: 'refund', providerPaymentId: 'pi_test_2' });
    });

    it('ignores a partially refunded charge', () => {
      expect(parse('charge.refunded', charge({ refunded: false }))).toBeNull();
    });

    it('skips a charge without a payment intent', () => {
      expect(
        parse('charge.refunded', charge({ payment_intent: null })),
      ).toBeNull();
    });
  });
});
