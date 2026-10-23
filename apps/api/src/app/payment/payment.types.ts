import type { Currency } from '../prisma/generated/enums';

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

export interface FulfillPaymentParams {
  paymentId: string;
  providerPaymentId: string;
}
