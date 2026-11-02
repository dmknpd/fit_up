import { ConflictException, ForbiddenException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma } from '../../prisma/generated/client';
import {
  ownedAccessorySelect,
  UserAccessoryService,
} from './user-accessory.service';

describe('UserAccessoryService', () => {
  let service: UserAccessoryService;

  const prisma = mockDeep<PrismaService>();

  const accessoryOption = { id: 'a-1', name: 'hat', imgPath: 'acc/h.png' };

  beforeEach(() => {
    mockReset(prisma);
    service = new UserAccessoryService(prisma);
  });

  describe('findAllOwned', () => {
    it('returns owned accessories as they are, including soft-deleted ones', async () => {
      prisma.userAccessory.findMany.mockResolvedValue([
        { accessory: accessoryOption },
      ] as never);

      await expect(service.findAllOwned('u-1')).resolves.toEqual([
        accessoryOption,
      ]);

      expect(prisma.userAccessory.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        orderBy: { accessory: { name: 'asc' } },
        select: { accessory: { select: ownedAccessorySelect } },
      });
    });

    it('resolves the query through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userAccessory.findMany.mockResolvedValue([
        { accessory: accessoryOption },
      ] as never);

      await service.findAllOwned('u-1', tx);

      expect(tx.userAccessory.findMany).toHaveBeenCalled();
      expect(prisma.userAccessory.findMany).not.toHaveBeenCalled();
    });
  });

  describe('findOwnedIds', () => {
    it('returns only the requested accessory ids the user owns', async () => {
      prisma.userAccessory.findMany.mockResolvedValue([
        { accessoryId: 'a-2' },
      ] as never);

      await expect(
        service.findOwnedIds('u-1', ['a-1', 'a-2']),
      ).resolves.toEqual(['a-2']);

      expect(prisma.userAccessory.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', accessoryId: { in: ['a-1', 'a-2'] } },
        select: { accessoryId: true },
      });
    });

    it('skips the query when no ids are requested', async () => {
      await expect(service.findOwnedIds('u-1', [])).resolves.toEqual([]);

      expect(prisma.userAccessory.findMany).not.toHaveBeenCalled();
    });
  });

  describe('findOwnedByIdOrThrow', () => {
    it('returns the owned accessory', async () => {
      prisma.userAccessory.findFirst.mockResolvedValue({
        accessory: accessoryOption,
      } as never);

      await expect(service.findOwnedByIdOrThrow('u-1', 'a-1')).resolves.toEqual(
        accessoryOption,
      );

      expect(prisma.userAccessory.findFirst).toHaveBeenCalledWith({
        where: {
          userId: 'u-1',
          accessoryId: 'a-1',
        },
        select: { accessory: { select: ownedAccessorySelect } },
      });
    });

    it('throws ForbiddenException when the user does not own the accessory', async () => {
      prisma.userAccessory.findFirst.mockResolvedValue(null);

      await expect(
        service.findOwnedByIdOrThrow('u-1', 'a-2'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('resolves the query through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userAccessory.findFirst.mockResolvedValue({
        accessory: accessoryOption,
      } as never);

      await service.findOwnedByIdOrThrow('u-1', 'a-1', tx);

      expect(tx.userAccessory.findFirst).toHaveBeenCalled();
      expect(prisma.userAccessory.findFirst).not.toHaveBeenCalled();
    });
  });

  describe('grant', () => {
    it('grants the accessory idempotently', async () => {
      await service.grant('u-1', 'a-1');

      expect(prisma.userAccessory.createMany).toHaveBeenCalledWith({
        data: [{ userId: 'u-1', accessoryId: 'a-1' }],
        skipDuplicates: true,
      });
    });

    it('runs through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();

      await service.grant('u-1', 'a-1', tx);

      expect(tx.userAccessory.createMany).toHaveBeenCalledWith({
        data: [{ userId: 'u-1', accessoryId: 'a-1' }],
        skipDuplicates: true,
      });
      expect(prisma.userAccessory.createMany).not.toHaveBeenCalled();
    });
  });

  describe('claim', () => {
    const ownership = { id: 'ua-1', userId: 'u-1', accessoryId: 'a-1' };

    const tx = mockDeep<Prisma.TransactionClient>();

    beforeEach(() => {
      mockReset(tx);
    });

    it('creates the ownership inside the given transaction', async () => {
      tx.userAccessory.findFirst.mockResolvedValue(null);
      tx.userAccessory.create.mockResolvedValue(ownership as never);

      await expect(service.claim('u-1', 'a-1', tx)).resolves.toEqual(ownership);

      expect(tx.userAccessory.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', accessoryId: 'a-1' },
        select: { id: true },
      });
      expect(tx.userAccessory.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', accessoryId: 'a-1' },
      });
    });

    it('fails instead of skipping the insert when the accessory is already owned', async () => {
      tx.userAccessory.findFirst.mockResolvedValue({ id: 'ua-1' } as never);

      await expect(service.claim('u-1', 'a-1', tx)).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(tx.userAccessory.create).not.toHaveBeenCalled();
    });
  });
});
