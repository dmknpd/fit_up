import type { CheckoutOutcome } from '../payment.types';

export const STRIPE_CLIENT = Symbol('STRIPE_CLIENT');

export const CHECKOUT_EVENT_OUTCOMES = {
  'checkout.session.completed': 'succeeded',
  'checkout.session.async_payment_succeeded': 'succeeded',
  'checkout.session.async_payment_failed': 'failed',
  'checkout.session.expired': 'expired',
} as const satisfies Record<string, CheckoutOutcome>;
