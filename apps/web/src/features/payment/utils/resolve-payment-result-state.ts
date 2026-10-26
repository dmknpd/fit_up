import type { PaymentStatus } from '@/lib/graphql/__generated__/graphql';

export type PaymentResultState =
  'canceled' | 'notFound' | 'pending' | 'succeeded' | 'refunded' | 'failed';

export function resolvePaymentResultState(
  status?: PaymentStatus,
  isCanceled = false,
): PaymentResultState {
  if (isCanceled) return 'canceled';
  if (!status) return 'notFound';
  if (status === 'pending') return 'pending';
  if (status === 'succeeded' || status === 'refunded') return status;

  return 'failed';
}
