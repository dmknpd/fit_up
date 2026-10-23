import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Prisma } from '../../prisma/generated/client';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from '../../user/profile/profile.service';
import { CoinTransactionService } from './coin-transaction.service';

describe('CoinTransactionService', () => {
  let service: CoinTransactionService;

  const prisma = mockDeep<PrismaService>();
  const profileService = mockDeep<ProfileService>();

  const transactionRow = {
    id: 'ct-1',
    userId: 'u-1',
    amount: 100,
    type: CoinTransactionType.deposit,
    paymentId: 'p-1',
    createdAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(profileService);
    service = new CoinTransactionService(prisma, profileService);

    prisma.$transaction.mockImplementation(async (callback) =>
      callback(prisma as unknown as Prisma.TransactionClient),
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
    it('creates a deposit transaction and credits the balance inside a transaction', async () => {
      prisma.coinTransaction.create.mockResolvedValue(transactionRow);

      await expect(
        service.createDeposit({
          userId: 'u-1',
          amount: 100,
          paymentId: 'p-1',
        }),
      ).resolves.toEqual(transactionRow);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 100,
          type: CoinTransactionType.deposit,
          paymentId: 'p-1',
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        100,
        prisma,
        false,
      );
    });

    it("joins the caller's transaction instead of opening its own", async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.coinTransaction.create.mockResolvedValue(transactionRow);

      await expect(
        service.createDeposit(
          { userId: 'u-1', amount: 100, paymentId: 'p-1' },
          tx,
        ),
      ).resolves.toEqual(transactionRow);

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 100,
          type: CoinTransactionType.deposit,
          paymentId: 'p-1',
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        100,
        tx,
        false,
      );
    });

    it('rejects a non-positive amount', async () => {
      await expect(
        service.createDeposit({
          userId: 'u-1',
          amount: -10,
          paymentId: 'p-1',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(profileService.updateBalance).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount', async () => {
      await expect(
        service.createDeposit({
          userId: 'u-1',
          amount: 1.5,
          paymentId: 'p-1',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('propagates balance errors so the transaction is rolled back', async () => {
      prisma.coinTransaction.create.mockResolvedValue(transactionRow);
      profileService.updateBalance.mockRejectedValue(
        new BadRequestException('Insufficient balance'),
      );

      await expect(
        service.createDeposit({
          userId: 'u-1',
          amount: 100,
          paymentId: 'p-1',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('createRefund', () => {
    it('creates a refund transaction and debits the balance', async () => {
      const refundRow = {
        ...transactionRow,
        amount: -100,
        type: CoinTransactionType.refund,
      };
      prisma.coinTransaction.create.mockResolvedValue(refundRow);

      await expect(
        service.createRefund({
          userId: 'u-1',
          amount: -100,
          paymentId: 'p-1',
        }),
      ).resolves.toEqual(refundRow);

      expect(prisma.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: -100,
          type: CoinTransactionType.refund,
          paymentId: 'p-1',
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        -100,
        prisma,
        true,
      );
    });

    it("joins the caller's transaction instead of opening its own", async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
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

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        -100,
        tx,
        true,
      );
    });

    it('rejects a non-negative amount', async () => {
      await expect(
        service.createRefund({
          userId: 'u-1',
          amount: 10,
          paymentId: 'p-1',
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });

  describe('createAdjustment', () => {
    const adjustmentRow = {
      ...transactionRow,
      amount: 50,
      type: CoinTransactionType.adjustment,
      paymentId: null,
    };

    it.each([50, -50])(
      'applies a %i adjustment without a payment',
      async (amount) => {
        prisma.coinTransaction.create.mockResolvedValue({
          ...adjustmentRow,
          amount,
        });

        await service.createAdjustment({ userId: 'u-1', amount });

        expect(prisma.coinTransaction.create).toHaveBeenCalledWith({
          data: {
            userId: 'u-1',
            amount,
            type: CoinTransactionType.adjustment,
            paymentId: null,
          },
        });
        expect(profileService.updateBalance).toHaveBeenCalledWith(
          'u-1',
          amount,
          prisma,
          true,
        );
      },
    );

    it("joins the caller's transaction instead of opening its own", async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.coinTransaction.create.mockResolvedValue(adjustmentRow);

      await expect(
        service.createAdjustment({ userId: 'u-1', amount: 50 }, tx),
      ).resolves.toEqual(adjustmentRow);

      expect(prisma.$transaction).not.toHaveBeenCalled();
      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 50,
          type: CoinTransactionType.adjustment,
          paymentId: null,
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        50,
        tx,
        true,
      );
    });

    it('rejects a zero amount', async () => {
      await expect(
        service.createAdjustment({ userId: 'u-1', amount: 0 }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount', async () => {
      await expect(
        service.createAdjustment({ userId: 'u-1', amount: 2.5 }),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });
});
