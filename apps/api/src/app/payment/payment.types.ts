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
  providerPaymentId: string;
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

export interface CheckoutSessionResult {
  paymentId: string;
  providerPaymentId: string | null;
  outcome: CheckoutOutcome;
  amountTotal: number | null;
  currency: string | null;
}

export interface FulfillPaymentParams {
  paymentId: string;
  providerPaymentId: string | null;
  amountTotal?: number | null;
  currency?: string | null;
}
