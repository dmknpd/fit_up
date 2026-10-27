import type { Currency, PaymentStatus } from '../prisma/generated/enums';

export interface CoinPackCheckoutParams {
  paymentId: string;
  coinPackId: string;
  name: string;
  coins: number;
  price: number;
  currency: Currency;
  successUrl: string;
  cancelUrl: string;
}

export interface ProviderCheckout {
  checkoutUrl: string;
}

export interface CoinPackCheckoutInfo {
  paymentId: string;
  checkoutUrl: string;
}

export type CheckoutOutcome = Extract<
  PaymentStatus,
  'succeeded' | 'failed' | 'expired'
>;

export type CheckoutFailureOutcome = Exclude<CheckoutOutcome, 'succeeded'>;

export interface CheckoutWebhookEvent {
  kind: 'checkout';
  paymentId: string;
  providerPaymentId: string | null;
  outcome: CheckoutOutcome;
  amountTotal: number | null;
  currency: string | null;
}

// Providers normalize their payloads into these events before PaymentService sees them.
export type PaymentWebhookEvent = CheckoutWebhookEvent;

export interface FulfillPaymentParams {
  paymentId: string;
  providerPaymentId: string | null;
  amountTotal?: number | null;
  currency?: string | null;
}
