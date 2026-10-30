import {
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '../prisma/generated/client';
import { UserAccessoryService } from './accessory/user-accessory.service';
import { CatService } from './cat/cat.service';
import { UserCatService } from './cat/user-cat.service';
import { characterSelect, CharacterService } from './character.service';
import { UpdateCharacterInput } from './character.input';

describe('CharacterService', () => {
  let service: CharacterService;

  const prisma = mockDeep<PrismaService>();
  const catService = mockDeep<CatService>();
  const userCatService = mockDeep<UserCatService>();
  const userAccessoryService = mockDeep<UserAccessoryService>();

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
    mockReset(catService);
    mockReset(userCatService);
    mockReset(userAccessoryService);
    service = new CharacterService(
      prisma,
      catService,
      userCatService,
      userAccessoryService,
    );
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

  describe('findOptions', () => {
    it('returns only the cats and accessories owned by the user', async () => {
      const catOption = { id: 'c-1', name: 'theodore', imgPath: 'cats/t.png' };
      const accessoryOption = { id: 'a-1', name: 'hat', imgPath: 'acc/h.png' };

      userCatService.findAllOwned.mockResolvedValue([catOption]);
      userAccessoryService.findAllOwned.mockResolvedValue([accessoryOption]);

      await expect(service.findOptions('u-1')).resolves.toEqual({
        cats: [catOption],
        accessories: [accessoryOption],
      });

      expect(userCatService.findAllOwned).toHaveBeenCalledWith('u-1');
      expect(userAccessoryService.findAllOwned).toHaveBeenCalledWith('u-1');
    });

    it('returns empty lists when the user owns nothing', async () => {
      userCatService.findAllOwned.mockResolvedValue([]);
      userAccessoryService.findAllOwned.mockResolvedValue([]);

      await expect(service.findOptions('u-1')).resolves.toEqual({
        cats: [],
        accessories: [],
      });
    });
  });

  describe('createDefault', () => {
    it('grants the default cat to the user and creates the character', async () => {
      catService.findDefaultOrThrow.mockResolvedValue({
        id: 'c-1',
      } as never);
      prisma.character.create.mockResolvedValue(characterRow);

      await expect(service.createDefault('u-1')).resolves.toEqual(characterRow);

      expect(userCatService.grant).toHaveBeenCalledWith(
        'u-1',
        'c-1',
        undefined,
      );
      expect(prisma.character.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', catId: 'c-1', accessoryId: null },
        select: characterSelect,
      });
    });

    it('grants the default cat and creates the character in the given transaction', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      catService.findDefaultOrThrow.mockResolvedValue({ id: 'c-1' } as never);
      tx.character.create.mockResolvedValue(characterRow);

      await service.createDefault('u-1', tx);

      expect(catService.findDefaultOrThrow).toHaveBeenCalledWith(tx);
      expect(userCatService.grant).toHaveBeenCalledWith('u-1', 'c-1', tx);
      expect(tx.character.create).toHaveBeenCalledWith({
        data: { userId: 'u-1', catId: 'c-1', accessoryId: null },
        select: characterSelect,
      });
    });

    it('throws when no default cat is configured', async () => {
      catService.findDefaultOrThrow.mockRejectedValue(
        new InternalServerErrorException('Default cat is not configured'),
      );

      await expect(service.createDefault('u-1')).rejects.toBeInstanceOf(
        InternalServerErrorException,
      );
      expect(userCatService.grant).not.toHaveBeenCalled();
      expect(prisma.character.create).not.toHaveBeenCalled();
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

    it('checks that the user owns the selected cat and accessory', async () => {
      const input: UpdateCharacterInput = {
        catId: 'c-2',
        accessoryId: 'a-2',
      };

      prisma.character.findUnique.mockResolvedValue(characterRow);
      prisma.character.update.mockResolvedValue(characterRow);

      await service.update('u-1', input);

      expect(userCatService.findOwnedByIdOrThrow).toHaveBeenCalledWith(
        'u-1',
        'c-2',
        undefined,
      );
      expect(userAccessoryService.findOwnedByIdOrThrow).toHaveBeenCalledWith(
        'u-1',
        'a-2',
        undefined,
      );
    });

    it('skips the accessory check when the accessory is removed', async () => {
      prisma.character.findUnique.mockResolvedValue(characterRow);
      prisma.character.update.mockResolvedValue(characterRow);

      await service.update('u-1', { catId: 'c-2', accessoryId: null });

      expect(userAccessoryService.findOwnedByIdOrThrow).not.toHaveBeenCalled();
    });

    it('throws ForbiddenException when the user does not own the cat', async () => {
      prisma.character.findUnique.mockResolvedValue(characterRow);
      userCatService.findOwnedByIdOrThrow.mockRejectedValue(
        new ForbiddenException(),
      );

      await expect(
        service.update('u-1', { catId: 'c-2', accessoryId: null }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(prisma.character.update).not.toHaveBeenCalled();
    });

    it('throws ForbiddenException when the user does not own the accessory', async () => {
      prisma.character.findUnique.mockResolvedValue(characterRow);
      userAccessoryService.findOwnedByIdOrThrow.mockRejectedValue(
        new ForbiddenException(),
      );

      await expect(
        service.update('u-1', { catId: 'c-2', accessoryId: 'a-2' }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(prisma.character.update).not.toHaveBeenCalled();
    });
  });
});
