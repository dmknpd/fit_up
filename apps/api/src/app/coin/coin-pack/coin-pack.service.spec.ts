import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import type { StorageQueueService } from '../../queue/storage/storage-queue.service';
import type { StripeService } from '../../stripe/stripe.service';
import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import { Currency } from '../../prisma/generated/enums';
import { CreateCoinPackInput, UpdateCoinPackInput } from './coin-pack.input';
import { CoinPackService } from './coin-pack.service';

describe('CoinPackService', () => {
  let service: CoinPackService;

  const prisma = mockDeep<PrismaService>();
  const storageQueue = mockDeep<StorageQueueService>();
  const stripe = mockDeep<StripeService>();
  const cache = mockCacheService();

  const coinPackRow = {
    id: 'cp-1',
    name: 'starter pack',
    imgPath: 'coin-packs/starter.png',
    coins: 100,
    price: 499,
    currency: Currency.USD,
    stripeProductId: 'prod_1',
    stripePriceId: 'price_1',
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(storageQueue);
    mockReset(stripe);
    registerCacheService(cache);
    service = new CoinPackService(prisma, storageQueue, stripe);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateCoinPackInput = {
      name: 'starter pack',
      imgPath: 'coin-packs/starter.png',
      coins: 100,
      price: 499,
      currency: 'USD',
    };

    const stripeIds = {
      stripeProductId: 'prod_1',
      stripePriceId: 'price_1',
    };

    beforeEach(() => {
      prisma.coinPack.findFirst.mockResolvedValue(null);
      stripe.createProductAndPriceForCoinPack.mockResolvedValue(stripeIds);
      stripe.deactivateProductAndPrice.mockResolvedValue(undefined);
      prisma.coinPack.create.mockResolvedValue(coinPackRow);
    });

    it('creates Stripe objects first and then the coin pack linked to them', async () => {
      await expect(service.create(input)).resolves.toEqual(coinPackRow);

      expect(prisma.coinPack.findFirst).toHaveBeenCalledWith({
        where: { name: 'starter pack', deletedAt: null },
        select: { id: true },
      });
      expect(stripe.createProductAndPriceForCoinPack).toHaveBeenCalledWith({
        id: expect.any(String),
        ...input,
      });
      expect(prisma.coinPack.create).toHaveBeenCalledWith({
        data: { id: expect.any(String), ...input, ...stripeIds },
      });
    });

    it('uses the same id for the Stripe idempotency keys and the row', async () => {
      await service.create(input);

      const stripeSource =
        stripe.createProductAndPriceForCoinPack.mock.calls[0][0];
      const createArgs = prisma.coinPack.create.mock.calls[0][0];

      expect(createArgs.data).toMatchObject({ id: stripeSource.id });
    });

    it('rejects a taken name without calling Stripe', async () => {
      prisma.coinPack.findFirst.mockResolvedValue(coinPackRow);

      await expect(service.create(input)).rejects.toBeInstanceOf(
        AlreadyExistException,
      );

      expect(stripe.createProductAndPriceForCoinPack).not.toHaveBeenCalled();
      expect(prisma.coinPack.create).not.toHaveBeenCalled();
    });

    it('deactivates the Stripe objects when the coin pack cannot be saved', async () => {
      const dbError = new Error('database is down');
      prisma.coinPack.create.mockRejectedValue(dbError);

      await expect(service.create(input)).rejects.toBe(dbError);

      expect(stripe.deactivateProductAndPrice).toHaveBeenCalledWith(
        stripeIds.stripeProductId,
        stripeIds.stripePriceId,
      );
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of active coin packs ordered by coins ascending', async () => {
      prisma.coinPack.findMany.mockResolvedValue([coinPackRow]);
      prisma.coinPack.count.mockResolvedValue(42);

      await expect(
        service.findPaginated({ page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [coinPackRow],
        pagination: {
          page: 2,
          limit: 12,
          totalCount: 42,
          totalPages: 4,
        },
      });

      expect(prisma.coinPack.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 12,
        take: 12,
        orderBy: [{ coins: 'asc' }, { createdAt: 'desc' }],
      });
      expect(prisma.coinPack.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns zero total pages when there are no coin packs', async () => {
      prisma.coinPack.findMany.mockResolvedValue([]);
      prisma.coinPack.count.mockResolvedValue(0);

      await expect(
        service.findPaginated({ page: 1, limit: 12 }),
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

  describe('findByIdOrThrow', () => {
    it('returns the coin pack with the given id', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);

      await expect(service.findByIdOrThrow('cp-1')).resolves.toEqual(
        coinPackRow,
      );

      expect(prisma.coinPack.findUnique).toHaveBeenCalledWith({
        where: { id: 'cp-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the coin pack does not exist', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('cp-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const input: UpdateCoinPackInput = {
      id: 'cp-1',
      name: 'starter pack',
      imgPath: 'coin-packs/starter.png',
    };

    it('throws NotFoundException when the coin pack does not exist', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(null);

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.coinPack.update).not.toHaveBeenCalled();
    });

    it('updates only the name and image', async () => {
      prisma.coinPack.findUnique.mockResolvedValue(coinPackRow);
      prisma.coinPack.update.mockResolvedValue(coinPackRow);

      await expect(service.update(input)).resolves.toEqual(coinPackRow);

      expect(prisma.coinPack.update).toHaveBeenCalledWith({
        where: { id: 'cp-1', deletedAt: null },
        data: { name: 'starter pack', imgPath: 'coin-packs/starter.png' },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.coinPack.findUnique.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/old.png',
      });
      prisma.coinPack.update.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/new.png',
      });

      await service.update({ ...input, imgPath: 'coin-packs/new.png' });

      expect(storageQueue.delete).toHaveBeenCalledWith('coin-packs/old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.coinPack.findUnique.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/same.png',
      });
      prisma.coinPack.update.mockResolvedValue({
        ...coinPackRow,
        imgPath: 'coin-packs/same.png',
      });

      await service.update({ ...input, imgPath: 'coin-packs/same.png' });

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('soft-deletes the coin pack by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.coinPack.update.mockResolvedValue({ ...coinPackRow, deletedAt });

      await expect(service.delete('cp-1')).resolves.toEqual({
        ...coinPackRow,
        deletedAt,
      });

      expect(prisma.coinPack.update).toHaveBeenCalledWith({
        where: { id: 'cp-1' },
        data: { deletedAt },
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });
});
