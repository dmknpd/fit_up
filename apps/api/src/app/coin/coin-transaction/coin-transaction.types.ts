import type { CoinTransactionType } from '../../prisma/generated/enums';

export interface CreateCoinTransactionInput {
  userId: string;
  amount: number;
  type: CoinTransactionType;
  paymentId: string | null;
}

export interface CreatePaymentCoinTransactionInput {
  userId: string;
  amount: number;
  paymentId: string;
}

export interface CreateNonPaymentCoinTransactionInput {
  userId: string;
  amount: number;
}
