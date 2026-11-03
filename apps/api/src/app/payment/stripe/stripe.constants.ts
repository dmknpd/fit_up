import type Stripe from 'stripe';
import type { CheckoutOutcome } from '../payment.types';

export const STRIPE_CLIENT = Symbol('STRIPE_CLIENT');

export type StripeCheckoutEvent =
  | Stripe.CheckoutSessionCompletedEvent
  | Stripe.CheckoutSessionAsyncPaymentSucceededEvent
  | Stripe.CheckoutSessionAsyncPaymentFailedEvent
  | Stripe.CheckoutSessionExpiredEvent;

export const CHECKOUT_EVENT_OUTCOMES = {
  'checkout.session.completed': 'succeeded',
  'checkout.session.async_payment_succeeded': 'succeeded',
  'checkout.session.async_payment_failed': 'failed',
  'checkout.session.expired': 'expired',
} as const satisfies Record<StripeCheckoutEvent['type'], CheckoutOutcome>;

export const CHECKOUT_EVENT_TYPES: ReadonlySet<string> = new Set(
  Object.keys(CHECKOUT_EVENT_OUTCOMES),
);

export const isCheckoutEvent = (
  event: Stripe.Event,
): event is StripeCheckoutEvent => CHECKOUT_EVENT_TYPES.has(event.type);

export type StripeRefundEvent = Stripe.ChargeRefundedEvent;

export const isRefundEvent = (
  event: Stripe.Event,
): event is StripeRefundEvent => event.type === 'charge.refunded';
