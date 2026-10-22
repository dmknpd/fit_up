import { CoinTransactionType } from '../../prisma/generated/enums';

export const OVERDRAFT_TYPES: ReadonlySet<CoinTransactionType> = new Set([
  CoinTransactionType.refund,
  CoinTransactionType.adjustment,
]);
