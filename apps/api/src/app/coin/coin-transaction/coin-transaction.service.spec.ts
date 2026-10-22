import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Prisma } from '../../prisma/generated/client';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CoinTransactionService } from './coin-transaction.service';

describe('CoinTransactionService', () => {
  let service: CoinTransactionService;

  const prisma = mockDeep<PrismaService>();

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
    service = new CoinTransactionService(prisma);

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
});
