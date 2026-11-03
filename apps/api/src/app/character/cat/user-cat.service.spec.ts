import { ConflictException, ForbiddenException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma } from '../../prisma/generated/client';
import { ownedCatSelect, UserCatService } from './user-cat.service';

describe('UserCatService', () => {
  let service: UserCatService;

  const prisma = mockDeep<PrismaService>();

  const catOption = { id: 'c-1', name: 'theodore', imgPath: 'cats/t.png' };

  beforeEach(() => {
    mockReset(prisma);
    service = new UserCatService(prisma);
  });

  describe('findAllOwned', () => {
    it('returns owned cats as they are, including soft-deleted ones', async () => {
      prisma.userCat.findMany.mockResolvedValue([{ cat: catOption }] as never);

      await expect(service.findAllOwned('u-1')).resolves.toEqual([catOption]);

      expect(prisma.userCat.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        orderBy: { cat: { name: 'asc' } },
        select: { cat: { select: ownedCatSelect } },
      });
    });

    it('resolves the query through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userCat.findMany.mockResolvedValue([{ cat: catOption }] as never);

      await service.findAllOwned('u-1', tx);

      expect(tx.userCat.findMany).toHaveBeenCalled();
      expect(prisma.userCat.findMany).not.toHaveBeenCalled();
    });
  });

  describe('findOwnedIds', () => {
    it('returns only the requested cat ids the user owns', async () => {
      prisma.userCat.findMany.mockResolvedValue([{ catId: 'c-2' }] as never);

      await expect(
        service.findOwnedIds('u-1', ['c-1', 'c-2']),
      ).resolves.toEqual(['c-2']);

      expect(prisma.userCat.findMany).toHaveBeenCalledWith({
        where: { userId: 'u-1', catId: { in: ['c-1', 'c-2'] } },
        select: { catId: true },
      });
    });

    it('skips the query when no ids are requested', async () => {
      await expect(service.findOwnedIds('u-1', [])).resolves.toEqual([]);

      expect(prisma.userCat.findMany).not.toHaveBeenCalled();
    });
  });

  describe('findOwnedByIdOrThrow', () => {
    it('returns the owned cat', async () => {
      prisma.userCat.findFirst.mockResolvedValue({ cat: catOption } as never);

      await expect(service.findOwnedByIdOrThrow('u-1', 'c-1')).resolves.toEqual(
        catOption,
      );

      expect(prisma.userCat.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', catId: 'c-1' },
        select: { cat: { select: ownedCatSelect } },
      });
    });

    it('throws ForbiddenException when the user does not own the cat', async () => {
      prisma.userCat.findFirst.mockResolvedValue(null);

      await expect(
        service.findOwnedByIdOrThrow('u-1', 'c-2'),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('resolves the query through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userCat.findFirst.mockResolvedValue({ cat: catOption } as never);

      await service.findOwnedByIdOrThrow('u-1', 'c-1', tx);

      expect(tx.userCat.findFirst).toHaveBeenCalled();
      expect(prisma.userCat.findFirst).not.toHaveBeenCalled();
    });
  });

  describe('grant', () => {
    it('grants the cat idempotently', async () => {
      await service.grant('u-1', 'c-1');

      expect(prisma.userCat.createMany).toHaveBeenCalledWith({
        data: [{ userId: 'u-1', catId: 'c-1' }],
        skipDuplicates: true,
      });
    });

    it('runs through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();

      await service.grant('u-1', 'c-1', tx);

      expect(tx.userCat.createMany).toHaveBeenCalledWith({
        data: [{ userId: 'u-1', catId: 'c-1' }],
        skipDuplicates: true,
      });
      expect(prisma.userCat.createMany).not.toHaveBeenCalled();
    });
  });

  describe('claim', () => {
    const ownership = { id: 'uc-1', userId: 'u-1', catId: 'c-1' };

    const tx = mockDeep<Prisma.TransactionClient>();

    beforeEach(() => {
      mockReset(tx);
    });

    it('creates the ownership inside the given transaction', async () => {
      tx.userCat.findFirst.mockResolvedValue(null);
      tx.userCat.create.mockResolvedValue(ownership as never);

      await expect(service.claim('u-1', 'c-1', tx)).resolves.toEqual(ownership);

      expect(tx.userCat.findFirst).toHaveBeenCalledWith({
        where: { userId: 'u-1', catId: 'c-1' },
        select: { id: true },
      });
      expect(tx.userCat.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', catId: 'c-1' },
      });
    });

    it('fails instead of skipping the insert when the cat is already owned', async () => {
      tx.userCat.findFirst.mockResolvedValue({ id: 'uc-1' } as never);

      await expect(service.claim('u-1', 'c-1', tx)).rejects.toBeInstanceOf(
        ConflictException,
      );

      expect(tx.userCat.create).not.toHaveBeenCalled();
    });
  });
});
