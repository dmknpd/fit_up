import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../prisma/prisma.service';
import { characterSelect, CharacterService } from './character.service';
import { CreateCharacterInput, UpdateCharacterInput } from './character.input';

describe('CharacterService', () => {
  let service: CharacterService;

  const prisma = mockDeep<PrismaService>();

  const characterRow = {
    id: 'ch-1',
    userId: 'u-1',
    catId: 'c-1',
    accessoryId: 'a-1',
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    service = new CharacterService(prisma);
  });

  describe('findByUserId', () => {
    it('returns the character with cat and accessory for the given user', async () => {
      prisma.character.findUnique.mockResolvedValue(characterRow);

      await expect(service.findByUserId('u-1')).resolves.toEqual(characterRow);

      expect(prisma.character.findUnique).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        select: characterSelect,
      });
    });

    it('returns null when the user has no character', async () => {
      prisma.character.findUnique.mockResolvedValue(null);

      await expect(service.findByUserId('u-1')).resolves.toBeNull();
    });
  });

  describe('findByUserIdOrThrow', () => {
    it('returns the character for the given user', async () => {
      prisma.character.findUnique.mockResolvedValue(characterRow);

      await expect(service.findByUserIdOrThrow('u-1')).resolves.toEqual(
        characterRow,
      );
    });

    it('throws NotFoundException when the user has no character', async () => {
      prisma.character.findUnique.mockResolvedValue(null);

      await expect(service.findByUserIdOrThrow('u-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    const input: CreateCharacterInput = {
      catId: 'c-1',
      accessoryId: 'a-1',
    };

    it('creates a character owned by the given user', async () => {
      prisma.character.create.mockResolvedValue(characterRow);

      await expect(service.create('u-1', input)).resolves.toEqual(characterRow);

      expect(prisma.character.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', ...input },
        select: characterSelect,
      });
    });

    it('creates a character without an accessory', async () => {
      prisma.character.create.mockResolvedValue({
        ...characterRow,
        accessoryId: null,
      });

      await expect(service.create('u-1', { catId: 'c-1' })).resolves.toEqual({
        ...characterRow,
        accessoryId: null,
      });

      expect(prisma.character.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', catId: 'c-1' },
        select: characterSelect,
      });
    });
  });

  describe('update', () => {
    it('throws NotFoundException when the user has no character', async () => {
      prisma.character.findUnique.mockResolvedValue(null);

      await expect(
        service.update('u-1', { catId: 'c-1', accessoryId: 'a-2' }),
      ).rejects.toBeInstanceOf(NotFoundException);
      expect(prisma.character.update).not.toHaveBeenCalled();
    });

    it('updates the character of the given user only', async () => {
      const input: UpdateCharacterInput = {
        catId: 'c-2',
        accessoryId: null,
      };
      const updatedRow = {
        ...characterRow,
        catId: 'c-2',
        accessoryId: null,
      };

      prisma.character.findUnique.mockResolvedValue(characterRow);
      prisma.character.update.mockResolvedValue(updatedRow);

      await expect(service.update('u-1', input)).resolves.toEqual(updatedRow);

      expect(prisma.character.findUnique).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        select: characterSelect,
      });
      expect(prisma.character.update).toHaveBeenCalledWith({
        where: { userId: 'u-1' },
        data: input,
        select: characterSelect,
      });
    });
  });
});
