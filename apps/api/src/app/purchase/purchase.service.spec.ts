import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AccessoryService } from '../character/accessory/accessory.service';
import { UserAccessoryService } from '../character/accessory/user-accessory.service';
import { CatService } from '../character/cat/cat.service';
import { UserCatService } from '../character/cat/user-cat.service';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';
import type { Prisma } from '../prisma/generated/client';
import { PurchaseItemType } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueueService } from '../queue/notification/notification-queue.service';
import { ProfileService } from '../user/profile/profile.service';
import { PurchaseService } from './purchase.service';

describe('PurchaseService', () => {
  let service: PurchaseService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const catService = mockDeep<CatService>();
  const accessoryService = mockDeep<AccessoryService>();
  const coinTransactionService = mockDeep<CoinTransactionService>();
  const profileService = mockDeep<ProfileService>();
  const userCatService = mockDeep<UserCatService>();
  const userAccessoryService = mockDeep<UserAccessoryService>();
  const notificationQueue = mockDeep<NotificationQueueService>();

  const cat = {
    id: 'c-1',
    name: 'theodore',
    imgPath: 'cats/theodore.png',
    price: 150,
    isDefault: false,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  const accessory = {
    id: 'a-1',
    name: 'bow tie',
    imgPath: 'accessories/bow-tie.png',
    price: 80,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(catService);
    mockReset(accessoryService);
    mockReset(coinTransactionService);
    mockReset(profileService);
    mockReset(userCatService);
    mockReset(userAccessoryService);
    mockReset(notificationQueue);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new PurchaseService(
      prisma,
      catService,
      accessoryService,
      coinTransactionService,
      profileService,
      userCatService,
      userAccessoryService,
      notificationQueue,
    );
  });

  describe('purchaseCat', () => {
    beforeEach(() => {
      catService.findByIdOrThrow.mockResolvedValue(cat);
      coinTransactionService.createPurchase.mockResolvedValue({
        id: 'ct-1',
      } as never);
      profileService.findByIdOrThrow.mockResolvedValue({
        balance: 850,
      } as never);
    });

    it('debits the price, claims the cat and records the purchase', async () => {
      await expect(service.purchaseCat('u-1', 'c-1')).resolves.toEqual({
        balance: 850,
        cat,
      });

      expect(catService.findByIdOrThrow).toHaveBeenCalledWith('c-1', tx);
      expect(userCatService.claim).toHaveBeenCalledWith('u-1', 'c-1', tx);
      expect(coinTransactionService.createPurchase).toHaveBeenCalledWith(
        { userId: 'u-1', amount: -150 },
        tx,
      );
      expect(tx.purchase.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          itemType: PurchaseItemType.cat,
          catId: 'c-1',
          price: 150,
          coinTransactionId: 'ct-1',
        },
      });
    });

    it('notifies about the purchase only after the transaction commits', async () => {
      await service.purchaseCat('u-1', 'c-1');

      expect(notificationQueue.coinSpend).toHaveBeenCalledWith({
        userId: 'u-1',
        name: 'theodore',
        price: 150,
      });
      expect(
        notificationQueue.coinSpend.mock.invocationCallOrder[0],
      ).toBeGreaterThan(prisma.$transaction.mock.invocationCallOrder[0]);
    });

    it('throws when the cat does not exist', async () => {
      catService.findByIdOrThrow.mockRejectedValue(
        new NotFoundException('Cat with id "c-404" not found'),
      );

      await expect(service.purchaseCat('u-1', 'c-404')).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(coinTransactionService.createPurchase).not.toHaveBeenCalled();
      expect(notificationQueue.coinSpend).not.toHaveBeenCalled();
    });

    it('refuses items with a negative price', async () => {
      catService.findByIdOrThrow.mockResolvedValue({ ...cat, price: -1 });

      await expect(service.purchaseCat('u-1', 'c-1')).rejects.toBeInstanceOf(
        BadRequestException,
      );

      expect(userCatService.claim).not.toHaveBeenCalled();
      expect(coinTransactionService.createPurchase).not.toHaveBeenCalled();
    });

    it('gives away free items', async () => {
      const freeCat = { ...cat, price: 0 };
      catService.findByIdOrThrow.mockResolvedValue(freeCat);

      await expect(service.purchaseCat('u-1', 'c-1')).resolves.toEqual({
        balance: 850,
        cat: freeCat,
      });

      expect(userCatService.claim).toHaveBeenCalledWith('u-1', 'c-1', tx);
      expect(tx.purchase.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          itemType: PurchaseItemType.cat,
          catId: 'c-1',
          price: 0,
          coinTransactionId: 'ct-1',
        },
      });
    });

    it('fails on an already owned cat without touching coins', async () => {
      userCatService.claim.mockRejectedValue(new ConflictException('owned'));

      await expect(service.purchaseCat('u-1', 'c-1')).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(coinTransactionService.createPurchase).not.toHaveBeenCalled();
      expect(notificationQueue.coinSpend).not.toHaveBeenCalled();
    });

    it('propagates an insufficient balance and skips the notification', async () => {
      coinTransactionService.createPurchase.mockRejectedValue(
        new BadRequestException('Insufficient balance'),
      );

      await expect(service.purchaseCat('u-1', 'c-1')).rejects.toThrow(
        'Insufficient balance',
      );

      expect(tx.purchase.create).not.toHaveBeenCalled();
      expect(notificationQueue.coinSpend).not.toHaveBeenCalled();
    });
  });

  describe('purchaseAccessory', () => {
    beforeEach(() => {
      accessoryService.findByIdOrThrow.mockResolvedValue(accessory);
      coinTransactionService.createPurchase.mockResolvedValue({
        id: 'ct-2',
      } as never);
      profileService.findByIdOrThrow.mockResolvedValue({
        balance: 920,
      } as never);
    });

    it('debits the price, claims the accessory and records the purchase', async () => {
      await expect(service.purchaseAccessory('u-1', 'a-1')).resolves.toEqual({
        balance: 920,
        accessory,
      });

      expect(accessoryService.findByIdOrThrow).toHaveBeenCalledWith('a-1', tx);
      expect(userAccessoryService.claim).toHaveBeenCalledWith('u-1', 'a-1', tx);
      expect(coinTransactionService.createPurchase).toHaveBeenCalledWith(
        { userId: 'u-1', amount: -80 },
        tx,
      );
      expect(tx.purchase.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          itemType: PurchaseItemType.accessory,
          accessoryId: 'a-1',
          price: 80,
          coinTransactionId: 'ct-2',
        },
      });
      expect(notificationQueue.coinSpend).toHaveBeenCalledWith({
        userId: 'u-1',
        name: 'bow tie',
        price: 80,
      });
    });

    it('throws when the accessory does not exist', async () => {
      accessoryService.findByIdOrThrow.mockRejectedValue(
        new NotFoundException('Accessory with id "a-404" not found'),
      );

      await expect(
        service.purchaseAccessory('u-1', 'a-404'),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(coinTransactionService.createPurchase).not.toHaveBeenCalled();
    });
  });
});
