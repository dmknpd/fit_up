import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Prisma } from '../../prisma/generated/client';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { ProfileService } from '../../user/profile/profile.service';
import { CoinTransactionService } from './coin-transaction.service';

describe('CoinTransactionService', () => {
  let service: CoinTransactionService;

  const prisma = mockDeep<PrismaService>();
  const profileService = mockDeep<ProfileService>();
  const notificationQueue = mockDeep<NotificationQueueService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const transactionRow = {
    id: 'ct-1',
    userId: 'u-1',
    amount: 100,
    type: CoinTransactionType.deposit,
    paymentId: 'p-1',
    note: null,
    createdAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(profileService);
    mockReset(notificationQueue);
    mockReset(tx);
    service = new CoinTransactionService(
      prisma,
      profileService,
      notificationQueue,
    );
  });

  describe('findPaginated', () => {
    it("returns the requested page of the user's transactions ordered by newest first", async () => {
      prisma.coinTransaction.findMany.mockResolvedValue([transactionRow]);
      prisma.coinTransaction.count.mockResolvedValue(42);

      await expect(
        service.findPaginated('u-1', { page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [transactionRow],
        pagination: {
          page: 2,
          limit: 12,
          totalCount: 42,
          totalPages: 4,
        },
      });

      expect(prisma.coinTransaction.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        skip: 12,
        take: 12,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.coinTransaction.count).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
      });
    });

    it('returns zero total pages when the user has no transactions', async () => {
      prisma.coinTransaction.findMany.mockResolvedValue([]);
      prisma.coinTransaction.count.mockResolvedValue(0);

      await expect(
        service.findPaginated('u-1', { page: 1, limit: 12 }),
      ).resolves.toEqual({
        items: [],
        pagination: {
          page: 1,
          limit: 12,
          totalCount: 0,
          totalPages: 0,
        },
      });
    });
  });

  describe('createDeposit', () => {
    it('creates a deposit transaction and credits the balance inside the given transaction', async () => {
      tx.coinTransaction.create.mockResolvedValue(transactionRow);

      await expect(
        service.createDeposit(
          { userId: 'u-1', amount: 100, paymentId: 'p-1' },
          tx,
        ),
      ).resolves.toEqual(transactionRow);

      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 100,
          type: CoinTransactionType.deposit,
          paymentId: 'p-1',
          note: null,
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        100,
        tx,
        false,
      );
      expect(prisma.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('rejects a non-positive amount before touching the transaction', async () => {
      await expect(
        service.createDeposit(
          { userId: 'u-1', amount: -10, paymentId: 'p-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
      expect(profileService.updateBalance).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount', async () => {
      await expect(
        service.createDeposit(
          { userId: 'u-1', amount: 1.5, paymentId: 'p-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('propagates balance errors so the caller can roll back', async () => {
      tx.coinTransaction.create.mockResolvedValue(transactionRow);
      profileService.updateBalance.mockRejectedValue(
        new BadRequestException('Insufficient balance'),
      );

      await expect(
        service.createDeposit(
          { userId: 'u-1', amount: 100, paymentId: 'p-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('createRefund', () => {
    it('creates a refund transaction and debits the balance inside the given transaction', async () => {
      const refundRow = {
        ...transactionRow,
        amount: -100,
        type: CoinTransactionType.refund,
      };
      tx.coinTransaction.create.mockResolvedValue(refundRow);

      await expect(
        service.createRefund(
          { userId: 'u-1', amount: -100, paymentId: 'p-1' },
          tx,
        ),
      ).resolves.toEqual(refundRow);

      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: -100,
          type: CoinTransactionType.refund,
          paymentId: 'p-1',
          note: null,
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        -100,
        tx,
        true,
      );
    });

    it('rejects a non-negative amount', async () => {
      await expect(
        service.createRefund(
          { userId: 'u-1', amount: 10, paymentId: 'p-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });
  });

  describe('createAdjustment', () => {
    const adjustmentRow = {
      ...transactionRow,
      amount: 50,
      type: CoinTransactionType.adjustment,
      paymentId: null,
      note: 'compensation for failed workout sync',
    };

    beforeEach(() => {
      prisma.$transaction.mockImplementation((fn) =>
        (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
      );
    });

    it.each([50, -50])(
      'applies a %i adjustment without a payment',
      async (amount) => {
        tx.coinTransaction.create.mockResolvedValue({
          ...adjustmentRow,
          amount,
        });

        await service.createAdjustment({
          userId: 'u-1',
          amount,
          note: 'compensation for failed workout sync',
        });

        expect(prisma.$transaction).toHaveBeenCalledTimes(1);
        expect(prisma.coinTransaction.create).not.toHaveBeenCalled();
        expect(tx.coinTransaction.create).toHaveBeenCalledWith({
          data: {
            userId: 'u-1',
            amount,
            type: CoinTransactionType.adjustment,
            paymentId: null,
            note: 'compensation for failed workout sync',
          },
        });
        expect(profileService.updateBalance).toHaveBeenCalledWith(
          'u-1',
          amount,
          tx,
          true,
        );
      },
    );

    it('returns the created transaction', async () => {
      tx.coinTransaction.create.mockResolvedValue(adjustmentRow);

      await expect(
        service.createAdjustment({
          userId: 'u-1',
          amount: 50,
          note: 'compensation for failed workout sync',
        }),
      ).resolves.toEqual(adjustmentRow);
    });

    it('rejects a zero amount without opening a transaction', async () => {
      await expect(
        service.createAdjustment({ userId: 'u-1', amount: 0, note: 'fix' }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount without opening a transaction', async () => {
      await expect(
        service.createAdjustment({ userId: 'u-1', amount: 2.5, note: 'fix' }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });
  });
});
