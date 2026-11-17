import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Prisma } from '../../prisma/generated/client';
import {
  CoinTransactionType,
  PurchaseItemType,
} from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from '../../user/profile/profile.service';
import { CoinTransactionService } from './coin-transaction.service';

describe('CoinTransactionService', () => {
  let service: CoinTransactionService;

  const prisma = mockDeep<PrismaService>();
  const profileService = mockDeep<ProfileService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const transactionRow = {
    id: 'ct-1',
    userId: 'u-1',
    amount: 100,
    type: CoinTransactionType.deposit,
    paymentId: 'p-1',
    expeditionId: null,
    wheelSpinId: null,
    note: null,
    createdAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(profileService);
    mockReset(tx);
    profileService.updateBalance.mockResolvedValue({ balance: 0 } as never);
    service = new CoinTransactionService(prisma, profileService);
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
        include: {
          purchase: { include: { cat: true, accessory: true } },
          expedition: { include: { location: true } },
        },
      });
      expect(prisma.coinTransaction.count).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
      });
    });

    it('returns the purchase details attached to purchase transactions', async () => {
      const cat = {
        id: 'cat-1',
        name: 'Barsik',
        imgPath: 'cats/barsik.png',
        price: 150,
        isDefault: false,
        createdAt: new Date('2026-01-01T00:00:00Z'),
        updatedAt: new Date('2026-01-01T00:00:00Z'),
      };
      const purchaseRow = {
        ...transactionRow,
        amount: -150,
        type: CoinTransactionType.purchase,
        paymentId: null,
        purchase: {
          id: 'pu-1',
          userId: 'u-1',
          itemType: PurchaseItemType.cat,
          catId: 'cat-1',
          accessoryId: null,
          price: 150,
          coinTransactionId: 'ct-1',
          createdAt: new Date('2026-01-15T10:00:00Z'),
          cat,
          accessory: null,
        },
      };

      prisma.coinTransaction.findMany.mockResolvedValue([purchaseRow]);
      prisma.coinTransaction.count.mockResolvedValue(1);

      await expect(
        service.findPaginated('u-1', { page: 1, limit: 12 }),
      ).resolves.toEqual({
        items: [purchaseRow],
        pagination: { page: 1, limit: 12, totalCount: 1, totalPages: 1 },
      });
    });

    it('returns the expedition details attached to reward transactions', async () => {
      const location = {
        id: 'l-1',
        name: 'dark forest',
        description: 'A gloomy forest',
        positionX: 10,
        positionY: 0,
        positionZ: -4,
        baseDuration: 30,
        baseReward: 25,
        requiredLevel: 5,
        createdAt: new Date('2026-01-15T10:00:00Z'),
        updatedAt: new Date('2026-01-15T10:00:00Z'),
        deletedAt: null,
      };
      const rewardRow = {
        ...transactionRow,
        amount: 27,
        type: CoinTransactionType.reward,
        paymentId: null,
        expeditionId: 'e-1',
        expedition: {
          id: 'e-1',
          userId: 'u-1',
          locationId: 'l-1',
          startedAt: new Date('2026-01-15T10:00:00Z'),
          readyAt: new Date('2026-01-15T10:00:28Z'),
          claimedAt: new Date('2026-01-15T10:05:00Z'),
          cancelledAt: null,
          reward: 27,
          createdAt: new Date('2026-01-15T10:00:00Z'),
          updatedAt: new Date('2026-01-15T10:05:00Z'),
          location,
        },
      };

      prisma.coinTransaction.findMany.mockResolvedValue([rewardRow]);
      prisma.coinTransaction.count.mockResolvedValue(1);

      await expect(
        service.findPaginated('u-1', { page: 1, limit: 12 }),
      ).resolves.toEqual({
        items: [rewardRow],
        pagination: { page: 1, limit: 12, totalCount: 1, totalPages: 1 },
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
      ).resolves.toEqual({ coinTransaction: transactionRow, balanceAfter: 0 });

      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 100,
          type: CoinTransactionType.deposit,
          paymentId: 'p-1',
          note: null,
          expeditionId: null,
          wheelSpinId: null,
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

  describe('createReward', () => {
    it('creates a reward transaction linked to its source and credits the balance', async () => {
      const rewardRow = {
        ...transactionRow,
        amount: 27,
        type: CoinTransactionType.reward,
        paymentId: null,
        expeditionId: 'e-1',
      };
      tx.coinTransaction.create.mockResolvedValue(rewardRow);

      await expect(
        service.createReward(
          { userId: 'u-1', amount: 27, expeditionId: 'e-1' },
          tx,
        ),
      ).resolves.toEqual({ coinTransaction: rewardRow, balanceAfter: 0 });

      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: 27,
          type: CoinTransactionType.reward,
          paymentId: null,
          note: null,
          expeditionId: 'e-1',
          wheelSpinId: null,
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        27,
        tx,
        false,
      );
    });

    it('rejects a non-positive amount before touching the transaction', async () => {
      await expect(
        service.createReward(
          { userId: 'u-1', amount: 0, expeditionId: 'e-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
      expect(profileService.updateBalance).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount', async () => {
      await expect(
        service.createReward(
          { userId: 'u-1', amount: 2.5, expeditionId: 'e-1' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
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
      ).resolves.toEqual({ coinTransaction: refundRow, balanceAfter: 0 });

      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: -100,
          type: CoinTransactionType.refund,
          paymentId: 'p-1',
          note: null,
          expeditionId: null,
          wheelSpinId: null,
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

  describe('createPurchase', () => {
    const purchaseRow = {
      ...transactionRow,
      amount: -150,
      type: CoinTransactionType.purchase,
      paymentId: null,
      note: null,
    };

    it('creates a purchase transaction and debits the balance inside the given transaction', async () => {
      tx.coinTransaction.create.mockResolvedValue(purchaseRow);

      await expect(
        service.createPurchase({ userId: 'u-1', amount: -150 }, tx),
      ).resolves.toEqual({ coinTransaction: purchaseRow, balanceAfter: 0 });

      expect(tx.coinTransaction.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          amount: -150,
          type: CoinTransactionType.purchase,
          paymentId: null,
          note: null,
          expeditionId: null,
          wheelSpinId: null,
        },
      });
      expect(profileService.updateBalance).toHaveBeenCalledWith(
        'u-1',
        -150,
        tx,
        false,
      );
    });

    it('rejects a non-negative amount before touching the transaction', async () => {
      await expect(
        service.createPurchase({ userId: 'u-1', amount: 10 }, tx),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount', async () => {
      await expect(
        service.createPurchase({ userId: 'u-1', amount: -2.5 }, tx),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('propagates insufficient balance so the caller can roll back', async () => {
      tx.coinTransaction.create.mockResolvedValue(purchaseRow);
      profileService.updateBalance.mockRejectedValue(
        new BadRequestException('Insufficient balance'),
      );

      await expect(
        service.createPurchase({ userId: 'u-1', amount: -150 }, tx),
      ).rejects.toThrow('Insufficient balance');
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

    it.each([50, -50])(
      'applies a %i adjustment without a payment inside the given transaction',
      async (amount) => {
        tx.coinTransaction.create.mockResolvedValue({
          ...adjustmentRow,
          amount,
        });
        profileService.updateBalance.mockResolvedValue({
          balance: 100 + amount,
        } as never);

        await expect(
          service.createAdjustment(
            {
              userId: 'u-1',
              amount,
              note: 'compensation for failed workout sync',
            },
            tx,
          ),
        ).resolves.toEqual({
          coinTransaction: { ...adjustmentRow, amount },
          balanceAfter: 100 + amount,
        });

        expect(tx.coinTransaction.create).toHaveBeenCalledWith({
          data: {
            userId: 'u-1',
            amount,
            type: CoinTransactionType.adjustment,
            paymentId: null,
            note: 'compensation for failed workout sync',
            expeditionId: null,
            wheelSpinId: null,
          },
        });
        expect(profileService.updateBalance).toHaveBeenCalledWith(
          'u-1',
          amount,
          tx,
          true,
        );
        expect(prisma.$transaction).not.toHaveBeenCalled();
      },
    );

    it('rejects a zero amount before touching the transaction', async () => {
      await expect(
        service.createAdjustment({ userId: 'u-1', amount: 0, note: 'fix' }, tx),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('rejects a non-integer amount', async () => {
      await expect(
        service.createAdjustment(
          { userId: 'u-1', amount: 2.5, note: 'fix' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(tx.coinTransaction.create).not.toHaveBeenCalled();
    });

    it('propagates balance errors so the caller can roll back', async () => {
      tx.coinTransaction.create.mockResolvedValue(adjustmentRow);
      profileService.updateBalance.mockRejectedValue(
        new BadRequestException('Insufficient balance'),
      );

      await expect(
        service.createAdjustment(
          { userId: 'u-1', amount: -50, note: 'fix' },
          tx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });
});
