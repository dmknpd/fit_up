import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { isUniqueConstraintViolation } from '../../../common/utils/prisma-error';
import { Prisma } from '../../prisma/generated/client';
import { XpTransactionType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  AwardQuestXpInput,
  AwardSessionXpInput,
  CreateXpTransactionInput,
} from './xp-transaction.types';

@Injectable()
export class XpTransactionService {
  constructor(private readonly prisma: PrismaService) {}

  async awardForSession(
    input: AwardSessionXpInput,
    tx: Prisma.TransactionClient,
  ) {
    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException('XP amount must be a positive integer');
    }

    return this.create(
      { ...input, type: XpTransactionType.workout_session },
      tx,
    );
  }

  async awardForQuest(input: AwardQuestXpInput, tx: Prisma.TransactionClient) {
    if (!Number.isInteger(input.amount) || input.amount <= 0) {
      throw new BadRequestException('XP amount must be a positive integer');
    }

    return this.create({ ...input, type: XpTransactionType.quest }, tx);
  }

  async getTotalXp(
    userId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<number> {
    const { _sum } = await (tx ?? this.prisma).xpTransaction.aggregate({
      where: { userId },
      _sum: { amount: true },
    });

    return _sum.amount ?? 0;
  }

  private async create(
    input: CreateXpTransactionInput,
    tx: Prisma.TransactionClient,
  ) {
    const {
      userId,
      amount,
      type,
      workoutSessionId = null,
      userQuestId = null,
    } = input;

    try {
      return await tx.xpTransaction.create({
        data: { userId, amount, type, workoutSessionId, userQuestId },
      });
    } catch (error) {
      // The unique indexes on the source columns make double awarding impossible
      if (isUniqueConstraintViolation(error)) {
        throw new ConflictException(
          'XP has already been awarded for this source',
        );
      }

      throw error;
    }
  }
}
