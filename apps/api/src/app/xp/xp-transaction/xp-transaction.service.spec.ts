import { BadRequestException, ConflictException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma } from '../../prisma/generated/client';
import { XpTransactionType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { XpTransactionService } from './xp-transaction.service';

describe('XpTransactionService', () => {
  let service: XpTransactionService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const transactionRow = {
    id: 'xt-1',
    userId: 'u-1',
    amount: 50,
    type: XpTransactionType.workout_session,
    workoutSessionId: 's-1',
    userQuestId: null,
    createdAt: new Date('2026-01-15T10:00:00Z'),
  };

  const uniqueViolation = new Prisma.PrismaClientKnownRequestError(
    'Unique constraint failed',
    { code: 'P2002', clientVersion: 'test' },
  );

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    service = new XpTransactionService(prisma);
  });

  describe('awardForSession', () => {
    it('creates a workout_session ledger entry', async () => {
      tx.xpTransaction.create.mockResolvedValue(transactionRow);

      await expect(
        service.awardForSession(
          { userId: 'u-1', amount: 50, workoutSessionId: 's-1' },
          tx,
        ),
      ).resolves.toEqual(transactionRow);

      expect(tx.xpTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 50,
          type: XpTransactionType.workout_session,
          workoutSessionId: 's-1',
          userQuestId: null,
        },
      });
    });

    it('rejects a source that was already awarded', async () => {
      tx.xpTransaction.create.mockRejectedValue(uniqueViolation);

      await expect(
        service.awardForSession(
          { userId: 'u-1', amount: 50, workoutSessionId: 's-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('awardForQuest', () => {
    it('creates a quest ledger entry', async () => {
      tx.xpTransaction.create.mockResolvedValue({
        ...transactionRow,
        type: XpTransactionType.quest,
        workoutSessionId: null,
        userQuestId: 'uq-1',
      });

      await service.awardForQuest(
        { userId: 'u-1', amount: 50, userQuestId: 'uq-1' },
        tx,
      );

      expect(tx.xpTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 50,
          type: XpTransactionType.quest,
          workoutSessionId: null,
          userQuestId: 'uq-1',
        },
      });
    });
  });

  describe('amount validation', () => {
    it.each([
      ['zero', 0],
      ['negative', -10],
      ['fractional', 1.5],
    ])('rejects a %s reward amount', async (_label, amount) => {
      await expect(
        service.awardForSession(
          { userId: 'u-1', amount, workoutSessionId: 's-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      await expect(
        service.awardForQuest(
          { userId: 'u-1', amount, userQuestId: 'uq-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.xpTransaction.create).not.toHaveBeenCalled();
    });
  });

  describe('getTotalXp', () => {
    it('sums the ledger through the prisma client when no transaction is given', async () => {
      prisma.xpTransaction.aggregate.mockResolvedValue({
        _sum: { amount: 120 },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(120);
      expect(prisma.xpTransaction.aggregate).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        _sum: { amount: true },
      });
    });

    it('sums the ledger inside the given transaction', async () => {
      tx.xpTransaction.aggregate.mockResolvedValue({
        _sum: { amount: 120 },
      } as never);

      await expect(service.getTotalXp('u-1', tx)).resolves.toBe(120);
      expect(tx.xpTransaction.aggregate).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        _sum: { amount: true },
      });
      expect(prisma.xpTransaction.aggregate).not.toHaveBeenCalled();
    });

    it('returns 0 for a user without any XP', async () => {
      prisma.xpTransaction.aggregate.mockResolvedValue({
        _sum: { amount: null },
      } as never);

      await expect(service.getTotalXp('u-1')).resolves.toBe(0);
    });
  });
});
