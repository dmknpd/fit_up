import type { CoinTransactionType } from '../../prisma/generated/enums';

export interface CreateCoinTransactionInput {
  userId: string;
  amount: number;
  type: CoinTransactionType;
  paymentId?: string | null;
  note?: string | null;
  expeditionId?: string | null;
}

export interface CreatePaymentCoinTransactionInput {
  userId: string;
  amount: number;
  paymentId: string;
}

export interface CreatePurchaseCoinTransactionInput {
  userId: string;
  amount: number;
}

export interface CreateRewardCoinTransactionInput {
  userId: string;
  amount: number;
  expeditionId: string;
}

export interface CreateAdjustmentInput {
  userId: string;
  amount: number;
  note: string;
}
