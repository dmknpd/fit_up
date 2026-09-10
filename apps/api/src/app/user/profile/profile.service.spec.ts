import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import type { Prisma } from '../../prisma/generated/client';
import { Sex } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProfileInput } from './profile.input';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  let service: ProfileService;

  const prisma = mockDeep<PrismaService>();

  const profile = {
    id: 'u-1',
    username: 'alex',
    avatarPath: null,
    sex: Sex.male,
    heightCm: 180,
    birthday: new Date('2000-01-01'),
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    service = new ProfileService(prisma);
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
});
