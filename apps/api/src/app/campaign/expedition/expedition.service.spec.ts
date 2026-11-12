import { BadRequestException, NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { CoinTransactionService } from '../../coin/coin-transaction/coin-transaction.service';
import { Prisma } from '../../prisma/generated/client';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { XpService } from '../../xp/xp.service';
import { LocationService } from '../location/location.service';
import { ExpeditionService } from './expedition.service';

describe('ExpeditionService', () => {
  let service: ExpeditionService;

  const prisma = mockDeep<PrismaService>();
  const locationService = mockDeep<LocationService>();
  const xpService = mockDeep<XpService>();
  const coinTransactionService = mockDeep<CoinTransactionService>();
  const notificationQueue = mockDeep<NotificationQueueService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const locationRow = {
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

  const expeditionRow = {
    id: 'e-1',
    userId: 'u-1',
    locationId: 'l-1',
    startedAt: new Date('2026-01-15T10:00:00Z'),
    readyAt: new Date('2026-01-15T10:00:28Z'),
    claimedAt: null,
    cancelledAt: null,
    reward: 27,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(locationService);
    mockReset(xpService);
    mockReset(coinTransactionService);
    mockReset(notificationQueue);
    mockReset(tx);

    locationService.findByIdOrThrow.mockResolvedValue(locationRow);
    xpService.getLevel.mockResolvedValue(8);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new ExpeditionService(
      prisma,
      locationService,
      xpService,
      coinTransactionService,
      notificationQueue,
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('estimate', () => {
    it('returns base values when the player level equals the required level', async () => {
      xpService.getLevel.mockResolvedValue(5);

      await expect(service.estimate('u-1', 'l-1')).resolves.toEqual({
        duration: 30,
        reward: 25,
        bonusPercent: 0,
        playerLevel: 5,
        requiredLevel: 5,
      });
    });

    it('scales duration and reward by the player level', async () => {
      await expect(service.estimate('u-1', 'l-1')).resolves.toEqual({
        duration: 28,
        reward: 27,
        bonusPercent: 6,
        playerLevel: 8,
        requiredLevel: 5,
      });
    });

    it('caps the level bonus at 50%', async () => {
      xpService.getLevel.mockResolvedValue(105);

      await expect(service.estimate('u-1', 'l-1')).resolves.toEqual({
        duration: 15,
        reward: 38,
        bonusPercent: 50,
        playerLevel: 105,
        requiredLevel: 5,
      });
    });

    it('never returns a duration shorter than one second', async () => {
      locationService.findByIdOrThrow.mockResolvedValue({
        ...locationRow,
        baseDuration: 1,
        baseReward: 1,
      });
      xpService.getLevel.mockResolvedValue(105);

      await expect(service.estimate('u-1', 'l-1')).resolves.toMatchObject({
        duration: 1,
        reward: 2,
      });
    });

    it('does not throw when the player level is below the required one', async () => {
      xpService.getLevel.mockResolvedValue(1);

      await expect(service.estimate('u-1', 'l-1')).resolves.toEqual({
        duration: 30,
        reward: 25,
        bonusPercent: 0,
        playerLevel: 1,
        requiredLevel: 5,
      });
    });
  });

  describe('findActive', () => {
    it('returns the unresolved expedition of the user', async () => {
      prisma.expedition.findFirst.mockResolvedValue(expeditionRow);

      await expect(service.findActive('u-1')).resolves.toEqual(expeditionRow);

      expect(prisma.expedition.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', claimedAt: null, cancelledAt: null },
        include: { location: true },
      });
    });

    it('returns null when the user has no active expedition', async () => {
      prisma.expedition.findFirst.mockResolvedValue(null);

      await expect(service.findActive('u-1')).resolves.toBeNull();
    });
  });

  describe('start', () => {
    it('creates an expedition with the estimated duration and reward', async () => {
      vi.useFakeTimers({ now: new Date('2026-01-15T10:00:00Z') });
      prisma.expedition.findFirst.mockResolvedValue(null);
      prisma.expedition.create.mockResolvedValue(expeditionRow);

      await expect(service.start('u-1', 'l-1')).resolves.toEqual(expeditionRow);

      expect(prisma.expedition.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', claimedAt: null, cancelledAt: null },
        include: { location: true },
      });
      expect(prisma.expedition.create).toHaveBeenCalledWith({
        data: {
          userId: 'u-1',
          locationId: 'l-1',
          reward: 27,
          startedAt: new Date('2026-01-15T10:00:00Z'),
          readyAt: new Date('2026-01-15T10:00:28Z'),
        },
      });
    });

    it('rejects when the player level is below the required one', async () => {
      prisma.expedition.findFirst.mockResolvedValue(null);
      xpService.getLevel.mockResolvedValue(1);

      await expect(service.start('u-1', 'l-1')).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.expedition.create).not.toHaveBeenCalled();
    });

    it('returns the active expedition instead of starting a new one', async () => {
      prisma.expedition.findFirst.mockResolvedValue(expeditionRow);

      await expect(service.start('u-1', 'l-2')).resolves.toEqual(expeditionRow);

      expect(prisma.expedition.create).not.toHaveBeenCalled();
      expect(locationService.findByIdOrThrow).not.toHaveBeenCalled();
    });
  });

  describe('claim', () => {
    const now = new Date('2026-01-15T10:05:00Z');

    const readyExpedition = {
      ...expeditionRow,
      readyAt: new Date('2026-01-15T10:00:28Z'),
    };

    const claimedExpedition = {
      ...readyExpedition,
      claimedAt: now,
    };

    const activeExpedition = {
      ...readyExpedition,
      location: { name: locationRow.name },
    };

    beforeEach(() => {
      vi.useFakeTimers({ now });
    });

    it('credits the reward and marks the expedition as claimed', async () => {
      tx.expedition.findFirst.mockResolvedValue(activeExpedition);
      tx.expedition.updateMany.mockResolvedValue({ count: 1 });
      coinTransactionService.createReward.mockResolvedValue({
        id: 'ct-1',
      } as never);

      await expect(service.claim('u-1', 'e-1')).resolves.toEqual(
        claimedExpedition,
      );

      expect(tx.expedition.updateMany).toHaveBeenCalledWith({
        where: {
          id: 'e-1',
          userId: 'u-1',
          claimedAt: null,
          cancelledAt: null,
          readyAt: { lte: now },
        },
        data: { claimedAt: now },
      });
      expect(coinTransactionService.createReward).toHaveBeenCalledWith(
        { userId: 'u-1', amount: 27, expeditionId: 'e-1' },
        tx,
      );
      expect(tx.expedition.update).not.toHaveBeenCalled();
      expect(notificationQueue.coinReward).toHaveBeenCalledWith({
        userId: 'u-1',
        name: `Expedition: ${locationRow.name}`,
        amount: 27,
      });
    });

    it('returns the claimed expedition without crediting twice on retry', async () => {
      tx.expedition.findFirst.mockResolvedValue(null);
      prisma.expedition.findFirst.mockResolvedValue(claimedExpedition);

      await expect(service.claim('u-1', 'e-1')).resolves.toEqual(
        claimedExpedition,
      );

      expect(coinTransactionService.createReward).not.toHaveBeenCalled();
      expect(notificationQueue.coinReward).not.toHaveBeenCalled();
    });

    it('does not credit when it loses the race to a concurrent claim', async () => {
      tx.expedition.findFirst.mockResolvedValue(activeExpedition);
      tx.expedition.updateMany.mockResolvedValue({ count: 0 });
      prisma.expedition.findFirst.mockResolvedValue(claimedExpedition);

      await expect(service.claim('u-1', 'e-1')).resolves.toEqual(
        claimedExpedition,
      );

      expect(coinTransactionService.createReward).not.toHaveBeenCalled();
      expect(notificationQueue.coinReward).not.toHaveBeenCalled();
    });

    it('rejects when the expedition is not ready yet', async () => {
      const futureExpedition = {
        ...expeditionRow,
        readyAt: new Date('2026-01-15T10:10:00Z'),
      };
      tx.expedition.findFirst.mockResolvedValue(null);
      prisma.expedition.findFirst.mockResolvedValue(futureExpedition);

      await expect(service.claim('u-1', 'e-1')).rejects.toThrow(
        'Expedition is not ready yet',
      );
      expect(coinTransactionService.createReward).not.toHaveBeenCalled();
      expect(notificationQueue.coinReward).not.toHaveBeenCalled();
    });

    it('rejects a cancelled expedition', async () => {
      tx.expedition.findFirst.mockResolvedValue(null);
      prisma.expedition.findFirst.mockResolvedValue({
        ...expeditionRow,
        cancelledAt: now,
      });

      await expect(service.claim('u-1', 'e-1')).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('rejects an expedition of another user', async () => {
      tx.expedition.findFirst.mockResolvedValue(null);
      prisma.expedition.findFirst.mockResolvedValue(null);

      await expect(service.claim('u-1', 'e-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('cancel', () => {
    const now = new Date('2026-01-15T10:05:00Z');

    const cancelledExpedition = {
      ...expeditionRow,
      cancelledAt: now,
    };

    const recordNotFound = new Prisma.PrismaClientKnownRequestError(
      'Record to update not found.',
      { code: 'P2025', clientVersion: '7.9.1' },
    );

    beforeEach(() => {
      vi.useFakeTimers({ now });
    });

    it('marks the active expedition as cancelled', async () => {
      prisma.expedition.update.mockResolvedValue(cancelledExpedition);

      await expect(service.cancel('u-1', 'e-1')).resolves.toEqual(
        cancelledExpedition,
      );

      expect(prisma.expedition.update).toHaveBeenCalledWith({
        where: {
          id: 'e-1',
          userId: 'u-1',
          claimedAt: null,
          cancelledAt: null,
          readyAt: { gt: now },
        },
        data: { cancelledAt: now },
      });
      expect(prisma.expedition.findFirst).not.toHaveBeenCalled();
    });

    it('rejects an expedition that is already ready', async () => {
      prisma.expedition.update.mockRejectedValue(recordNotFound);
      prisma.expedition.findFirst.mockResolvedValue(expeditionRow);

      await expect(service.cancel('u-1', 'e-1')).rejects.toThrow(
        'Expedition is ready and can no longer be cancelled',
      );
    });

    it('returns an already cancelled expedition instead of failing', async () => {
      prisma.expedition.update.mockRejectedValue(recordNotFound);
      prisma.expedition.findFirst.mockResolvedValue(cancelledExpedition);

      await expect(service.cancel('u-1', 'e-1')).resolves.toEqual(
        cancelledExpedition,
      );
    });

    it('rejects an already claimed expedition', async () => {
      prisma.expedition.update.mockRejectedValue(recordNotFound);
      prisma.expedition.findFirst.mockResolvedValue({
        ...expeditionRow,
        claimedAt: now,
      });

      await expect(service.cancel('u-1', 'e-1')).rejects.toThrow(
        'Expedition was already claimed',
      );
    });

    it('rejects an expedition of another user', async () => {
      prisma.expedition.update.mockRejectedValue(recordNotFound);
      prisma.expedition.findFirst.mockResolvedValue(null);

      await expect(service.cancel('u-1', 'e-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('rethrows unexpected database errors', async () => {
      const error = new Error('connection lost');
      prisma.expedition.update.mockRejectedValue(error);

      await expect(service.cancel('u-1', 'e-1')).rejects.toBe(error);
      expect(prisma.expedition.findFirst).not.toHaveBeenCalled();
    });
  });
});
