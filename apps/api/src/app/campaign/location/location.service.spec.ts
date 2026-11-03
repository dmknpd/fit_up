import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateLocationInput, UpdateLocationInput } from './location.input';
import { LocationService } from './location.service';

describe('LocationService', () => {
  let service: LocationService;

  const prisma = mockDeep<PrismaService>();
  const cache = mockCacheService();

  const locationRow = {
    id: 'l-1',
    name: 'dark forest',
    slug: 'dark-forest',
    description: 'A gloomy forest',
    positionX: 10,
    positionY: 0,
    positionZ: -4,
    baseDuration: 30,
    baseReward: 25,
    requiredLevel: 3,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    registerCacheService(cache);
    service = new LocationService(prisma);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateLocationInput = {
      name: 'Dark Forest',
      description: 'A gloomy forest',
      positionX: 10,
      positionY: 0,
      positionZ: -4,
      baseDuration: 30,
      baseReward: 25,
      requiredLevel: 3,
    };

    it('creates a location with a generated slug', async () => {
      prisma.location.create.mockResolvedValue(locationRow);

      await expect(service.create(input)).resolves.toEqual(locationRow);

      expect(prisma.location.create).toHaveBeenCalledWith({
        data: { ...input, slug: 'dark-forest' },
      });
    });
  });

  describe('findAll', () => {
    it('returns all active locations ordered by name', async () => {
      prisma.location.findMany.mockResolvedValue([locationRow]);

      await expect(service.findAll()).resolves.toEqual([locationRow]);

      expect(prisma.location.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { name: 'asc' },
      });
    });

    it('returns an empty list when there are no locations', async () => {
      prisma.location.findMany.mockResolvedValue([]);

      await expect(service.findAll()).resolves.toEqual([]);
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the location with the given id', async () => {
      prisma.location.findUnique.mockResolvedValue(locationRow);

      await expect(service.findByIdOrThrow('l-1')).resolves.toEqual(
        locationRow,
      );

      expect(prisma.location.findUnique).toHaveBeenCalledWith({
        where: { id: 'l-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the location does not exist', async () => {
      prisma.location.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('l-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findOneBySlug', () => {
    it('resolves the slug to an id and returns the location', async () => {
      prisma.location.findUnique.mockResolvedValue(locationRow);

      await expect(service.findOneBySlug('dark-forest')).resolves.toEqual(
        locationRow,
      );

      expect(prisma.location.findUnique).toHaveBeenNthCalledWith(1, {
        where: { slug: 'dark-forest', deletedAt: null },
        select: { id: true },
      });
      expect(prisma.location.findUnique).toHaveBeenNthCalledWith(2, {
        where: { id: 'l-1', deletedAt: null },
      });
    });

    it('throws NotFoundException when the location does not exist', async () => {
      prisma.location.findUnique.mockResolvedValue(null);

      await expect(
        service.findOneBySlug('missing-location'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    const input: UpdateLocationInput = {
      id: 'l-1',
      name: 'Sunny Meadow',
      description: null,
      positionX: 1,
      positionY: 2,
      positionZ: 3,
      baseDuration: 60,
      baseReward: 50,
      requiredLevel: 5,
    };

    it('throws NotFoundException when the location does not exist', async () => {
      prisma.location.findUnique.mockResolvedValue(null);

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.location.update).not.toHaveBeenCalled();
    });

    it('updates the location and regenerates the slug', async () => {
      prisma.location.findUnique.mockResolvedValue(locationRow);
      prisma.location.update.mockResolvedValue({ ...locationRow, ...input });

      await expect(service.update(input)).resolves.toEqual({
        ...locationRow,
        ...input,
      });

      expect(prisma.location.update).toHaveBeenCalledWith({
        where: { id: 'l-1', deletedAt: null },
        data: {
          name: 'Sunny Meadow',
          slug: 'sunny-meadow',
          description: null,
          positionX: 1,
          positionY: 2,
          positionZ: 3,
          baseDuration: 60,
          baseReward: 50,
          requiredLevel: 5,
        },
      });
    });
  });

  describe('delete', () => {
    it('soft-deletes the location by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.location.update.mockResolvedValue({ ...locationRow, deletedAt });

      await expect(service.delete('l-1')).resolves.toEqual({
        ...locationRow,
        deletedAt,
      });

      expect(prisma.location.update).toHaveBeenCalledWith({
        where: { id: 'l-1' },
        data: { deletedAt },
      });
    });
  });
});
