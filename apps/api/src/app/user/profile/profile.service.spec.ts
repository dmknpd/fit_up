import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import { Prisma } from '../../prisma/generated/client';
import { Sex } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import type { StorageQueueService } from '../../queue/storage/storage-queue.service';
import { CreateProfileInput } from './profile.input';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;

  const prisma = mockDeep<PrismaService>();
  const storageQueue = mockDeep<StorageQueueService>();

  const profile = {
    id: 'u-1',
    username: 'alex',
    avatarPath: null,
    sex: Sex.male,
    heightCm: 180,
    birthday: new Date('2000-01-01'),
    balance: 0,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(storageQueue);
    service = new ProfileService(prisma, storageQueue);
  });

  describe('findById', () => {
    it('returns profile by id', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(profile);

      await expect(service.findById('u-1')).resolves.toEqual(profile);
      expect(prisma.userProfile.findUnique).toHaveBeenCalledWith({
        where: { id: 'u-1' },
      });
    });

    it('returns null when profile is not found', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.findById('nope')).resolves.toBeNull();
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns profile when found', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(profile);

      await expect(service.findByIdOrThrow('u-1')).resolves.toEqual(profile);
    });

    it('throws NotFoundException when profile is not found', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findPaginated', () => {
    it('returns the requested page of profiles ordered by newest first', async () => {
      prisma.userProfile.findMany.mockResolvedValue([profile]);
      prisma.userProfile.count.mockResolvedValue(30);

      await expect(
        service.findPaginated({ page: 2, limit: 12 }),
      ).resolves.toEqual({
        items: [profile],
        pagination: { page: 2, limit: 12, totalCount: 30, totalPages: 3 },
      });

      expect(prisma.userProfile.findMany).toHaveBeenCalledWith({
        skip: 12,
        take: 12,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.userProfile.count).toHaveBeenCalledWith();
    });
  });

  describe('updateBalance', () => {
    const creditedProfile = { ...profile, balance: 50 };
    const recordNotFound = new Prisma.PrismaClientKnownRequestError(
      'Record to update not found.',
      { code: 'P2025', clientVersion: '7.9.1' },
    );

    it('increments the balance when delta is positive', async () => {
      prisma.userProfile.update.mockResolvedValue(creditedProfile);

      await expect(service.updateBalance('u-1', 50)).resolves.toEqual(
        creditedProfile,
      );

      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { id: 'u-1' },
        data: { balance: { increment: 50 } },
      });
      expect(prisma.userProfile.findUnique).not.toHaveBeenCalled();
    });

    it('debits the balance when delta is negative and funds are sufficient', async () => {
      prisma.userProfile.update.mockResolvedValue({ ...profile, balance: 0 });

      await service.updateBalance('u-1', -30);

      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { id: 'u-1', balance: { gte: 30 } },
        data: { balance: { increment: -30 } },
      });
    });

    it('throws BadRequestException when funds are insufficient', async () => {
      prisma.userProfile.update.mockRejectedValue(recordNotFound);
      prisma.userProfile.findUnique.mockResolvedValue(profile);

      await expect(service.updateBalance('u-1', -100)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('debits below zero without the balance guard when allowNegative is set', async () => {
      prisma.userProfile.update.mockResolvedValue({
        ...profile,
        balance: -100,
      });

      await expect(
        service.updateBalance('u-1', -100, undefined, true),
      ).resolves.toEqual({ ...profile, balance: -100 });

      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { id: 'u-1' },
        data: { balance: { increment: -100 } },
      });
    });

    it('still throws NotFoundException for a missing profile when allowNegative is set', async () => {
      prisma.userProfile.update.mockRejectedValue(recordNotFound);
      prisma.userProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.updateBalance('nope', -10, undefined, true),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws NotFoundException when the profile is missing', async () => {
      prisma.userProfile.update.mockRejectedValue(recordNotFound);
      prisma.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.updateBalance('nope', 10)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('rethrows unexpected database errors', async () => {
      const error = new Error('connection lost');
      prisma.userProfile.update.mockRejectedValue(error);

      await expect(service.updateBalance('u-1', 10)).rejects.toBe(error);
    });

    it('rejects non-integer deltas', async () => {
      await expect(service.updateBalance('u-1', 1.5)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(prisma.userProfile.update).not.toHaveBeenCalled();
    });

    it('returns the profile unchanged for a zero delta', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(profile);

      await expect(service.updateBalance('u-1', 0)).resolves.toEqual(profile);
      expect(prisma.userProfile.update).not.toHaveBeenCalled();
    });

    it('uses the provided transaction instead of this.prisma', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userProfile.update.mockResolvedValue(creditedProfile);

      await expect(service.updateBalance('u-1', 5, tx)).resolves.toEqual(
        creditedProfile,
      );

      expect(prisma.userProfile.update).not.toHaveBeenCalled();
      expect(prisma.userProfile.findUnique).not.toHaveBeenCalled();
      expect(tx.userProfile.update).toHaveBeenCalledWith({
        where: { id: 'u-1' },
        data: { balance: { increment: 5 } },
      });
    });
  });

  describe('ensureUsernameIsUnique', () => {
    it('does not throw when username is available', async () => {
      prisma.userProfile.findFirst.mockResolvedValue(null);

      await expect(
        service.ensureUsernameIsUnique('free-name'),
      ).resolves.toBeUndefined();
      expect(prisma.userProfile.findFirst).toHaveBeenCalledWith({
        where: {
          username: { equals: 'free-name', mode: 'insensitive' },
        },
      });
    });

    it('throws AlreadyExistException when username is taken (case-insensitive)', async () => {
      prisma.userProfile.findFirst.mockResolvedValue(profile);

      await expect(
        service.ensureUsernameIsUnique('ALEX'),
      ).rejects.toBeInstanceOf(AlreadyExistException);
    });
  });

  describe('create', () => {
    const input: CreateProfileInput = {
      username: 'alex',
      sex: Sex.male,
      heightCm: 180,
      birthday: new Date('2000-01-01'),
    };

    it('creates profile when username is unique', async () => {
      prisma.userProfile.findFirst.mockResolvedValue(null);
      prisma.userProfile.create.mockResolvedValue(profile);

      await expect(service.create('u-1', input)).resolves.toEqual(profile);

      expect(prisma.userProfile.findFirst).toHaveBeenCalledWith({
        where: { username: { equals: 'alex', mode: 'insensitive' } },
      });
      expect(prisma.userProfile.create).toHaveBeenCalledWith({
        data: { id: 'u-1', ...input },
      });
    });

    it('throws AlreadyExistException when username is taken and does not create', async () => {
      prisma.userProfile.findFirst.mockResolvedValue(profile);

      await expect(service.create('u-2', input)).rejects.toBeInstanceOf(
        AlreadyExistException,
      );
      expect(prisma.userProfile.create).not.toHaveBeenCalled();
    });

    it('uses the provided transaction instead of this.prisma', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.userProfile.findFirst.mockResolvedValue(null);
      tx.userProfile.create.mockResolvedValue(profile);

      await expect(service.create('u-1', input, tx)).resolves.toEqual(profile);

      expect(prisma.userProfile.findFirst).not.toHaveBeenCalled();
      expect(prisma.userProfile.create).not.toHaveBeenCalled();
      expect(tx.userProfile.findFirst).toHaveBeenCalledWith({
        where: { username: { equals: 'alex', mode: 'insensitive' } },
      });
      expect(tx.userProfile.create).toHaveBeenCalledWith({
        data: { id: 'u-1', ...input },
      });
    });
  });

  describe('update', () => {
    const updatedProfile = { ...profile, heightCm: 190 };

    const input = {
      sex: Sex.male,
      heightCm: 190,
      birthday: new Date('2000-01-01'),
    };

    beforeEach(() => {
      prisma.userProfile.findUnique.mockResolvedValue(profile);
      prisma.userProfile.update.mockResolvedValue(updatedProfile);
    });

    it('updates the profile of the current user', async () => {
      await expect(service.update('u-1', input)).resolves.toEqual(
        updatedProfile,
      );

      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { id: 'u-1' },
        data: input,
      });
    });

    it('throws NotFoundException when profile is missing and does not update', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.update('nope', input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.userProfile.update).not.toHaveBeenCalled();
    });

    it('does not touch username uniqueness (username is immutable)', async () => {
      await service.update('u-1', input);

      expect(prisma.userProfile.findFirst).not.toHaveBeenCalled();
    });
  });

  describe('updateAvatar', () => {
    const updatedProfile = { ...profile, avatarPath: 'avatars/u-1.png' };

    it('updates the avatar of the current user', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(profile);
      prisma.userProfile.update.mockResolvedValue(updatedProfile);

      await expect(
        service.updateAvatar('u-1', 'avatars/u-1.png'),
      ).resolves.toEqual(updatedProfile);

      expect(prisma.userProfile.update).toHaveBeenCalledWith({
        where: { id: 'u-1' },
        data: { avatarPath: 'avatars/u-1.png' },
      });
    });

    it('throws NotFoundException when profile is missing and does not update', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.updateAvatar('nope', 'avatars/nope.png'),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.userProfile.update).not.toHaveBeenCalled();
    });

    it('deletes the previous avatar file when it is replaced', async () => {
      prisma.userProfile.findUnique.mockResolvedValue({
        ...profile,
        avatarPath: 'avatars/old.png',
      });
      prisma.userProfile.update.mockResolvedValue(updatedProfile);

      await service.updateAvatar('u-1', 'avatars/u-1.png');

      expect(storageQueue.delete).toHaveBeenCalledWith('avatars/old.png');
    });

    it('keeps the previous avatar file when the path is unchanged', async () => {
      prisma.userProfile.findUnique.mockResolvedValue({
        ...profile,
        avatarPath: 'avatars/same.png',
      });
      prisma.userProfile.update.mockResolvedValue(updatedProfile);

      await service.updateAvatar('u-1', 'avatars/same.png');

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('does not delete anything when there was no previous avatar', async () => {
      prisma.userProfile.findUnique.mockResolvedValue(profile);
      prisma.userProfile.update.mockResolvedValue(updatedProfile);

      await service.updateAvatar('u-1', 'avatars/u-1.png');

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });
});
