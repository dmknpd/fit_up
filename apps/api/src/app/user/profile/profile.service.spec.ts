import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AlreadyExistException } from '../../../common/exception/already-exist.exception';
import { PrismaService } from '../../prisma/prisma.service';
import { Sex } from '../../prisma/generated/enums';
import { CreateProfileInput } from './profile.input';
import { ProfileService } from './profile.service';
import { Prisma } from '../../prisma/generated/client';

describe('ProfileService', () => {
  let service: ProfileService;

  const profile = { id: 'user-1', username: 'alex', sex: Sex.male };

  const prismaMock = {
    userProfile: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new ProfileService(prismaMock as unknown as PrismaService);
  });

  describe('findById', () => {
    it('returns profile by id', async () => {
      prismaMock.userProfile.findUnique.mockResolvedValue(profile);

      await expect(service.findById('user-1')).resolves.toEqual(profile);
      expect(prismaMock.userProfile.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
      });
    });

    it('returns null when profile is not found', async () => {
      prismaMock.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.findById('nope')).resolves.toBeNull();
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns profile when found', async () => {
      prismaMock.userProfile.findUnique.mockResolvedValue(profile);

      await expect(service.findByIdOrThrow('user-1')).resolves.toEqual(profile);
    });

    it('throws NotFoundException when profile is not found', async () => {
      prismaMock.userProfile.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('ensureUsernameIsUnique', () => {
    it('does not throw when username is available', async () => {
      prismaMock.userProfile.findFirst.mockResolvedValue(null);

      await expect(
        service.ensureUsernameIsUnique('free-name'),
      ).resolves.toBeUndefined();
      expect(prismaMock.userProfile.findFirst).toHaveBeenCalledWith({
        where: {
          username: { equals: 'free-name', mode: 'insensitive' },
        },
      });
    });

    it('throws AlreadyExistException when username is taken (case-insensitive)', async () => {
      prismaMock.userProfile.findFirst.mockResolvedValue(profile);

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
      prismaMock.userProfile.findFirst.mockResolvedValue(null);
      prismaMock.userProfile.create.mockResolvedValue({
        id: 'user-1',
        ...input,
      });

      await expect(service.create('user-1', input)).resolves.toEqual({
        id: 'user-1',
        ...input,
      });

      expect(prismaMock.userProfile.findFirst).toHaveBeenCalledWith({
        where: { username: { equals: 'alex', mode: 'insensitive' } },
      });
      expect(prismaMock.userProfile.create).toHaveBeenCalledWith({
        data: { id: 'user-1', ...input },
      });
    });

    it('throws AlreadyExistException when username is taken and does not create', async () => {
      prismaMock.userProfile.findFirst.mockResolvedValue(profile);

      await expect(service.create('user-2', input)).rejects.toBeInstanceOf(
        AlreadyExistException,
      );
      expect(prismaMock.userProfile.create).not.toHaveBeenCalled();
    });

    it('uses the provided transaction instead of this.prisma', async () => {
      const tx = {
        userProfile: {
          findFirst: vi.fn().mockResolvedValue(null),
          create: vi.fn().mockResolvedValue({ id: 'user-1', ...input }),
        },
      } as unknown as Prisma.TransactionClient;

      await expect(service.create('user-1', input, tx)).resolves.toEqual({
        id: 'user-1',
        ...input,
      });

      expect(prismaMock.userProfile.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.userProfile.create).not.toHaveBeenCalled();
      expect(tx.userProfile.findFirst).toHaveBeenCalledWith({
        where: { username: { equals: 'alex', mode: 'insensitive' } },
      });
      expect(tx.userProfile.create).toHaveBeenCalledWith({
        data: { id: 'user-1', ...input },
      });
    });
  });
});
