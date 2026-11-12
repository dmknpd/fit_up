import type { XpTransactionType } from '../../prisma/generated/enums';

export interface CreateXpTransactionInput {
  userId: string;
  amount: number;
  type: XpTransactionType;
  workoutSessionId?: string | null;
  userQuestId?: string | null;
}

export interface AwardSessionXpInput {
  userId: string;
  amount: number;
  workoutSessionId: string;
}

export interface AwardQuestXpInput {
  userId: string;
  amount: number;
  userQuestId: string;
}
