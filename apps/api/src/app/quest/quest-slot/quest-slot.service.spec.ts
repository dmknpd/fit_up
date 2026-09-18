import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { QuestType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateQuestSlotInput } from './quest-slot.input';
import { QuestSlotService } from './quest-slot.service';

describe('QuestSlotService', () => {
  let service: QuestSlotService;

  const prisma = mockDeep<PrismaService>();

  const slotRow = {
    id: 's-1',
    type: QuestType.daily,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    service = new QuestSlotService(prisma);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateQuestSlotInput = { type: QuestType.daily };

    it('creates a slot with the given input', async () => {
      prisma.questSlot.create.mockResolvedValue(slotRow);

      await expect(service.create(input)).resolves.toEqual(slotRow);

      expect(prisma.questSlot.create).toHaveBeenCalledWith({ data: input });
    });
  });

  describe('findMany', () => {
    it('returns active slots ordered by createdAt', async () => {
      prisma.questSlot.findMany.mockResolvedValue([slotRow]);

      await expect(service.findMany()).resolves.toEqual([slotRow]);

      expect(prisma.questSlot.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        orderBy: { createdAt: 'asc' },
      });
    });
  });

  describe('findById', () => {
    it('returns the slot with the given id', async () => {
      prisma.questSlot.findUnique.mockResolvedValue(slotRow);

      await expect(service.findById('s-1')).resolves.toEqual(slotRow);

      expect(prisma.questSlot.findUnique).toHaveBeenCalledWith({
        where: { id: 's-1', deletedAt: null },
      });
    });

    it('returns null when the slot does not exist', async () => {
      prisma.questSlot.findUnique.mockResolvedValue(null);

      await expect(service.findById('s-1')).resolves.toBeNull();
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the slot with the given id', async () => {
      prisma.questSlot.findUnique.mockResolvedValue(slotRow);

      await expect(service.findByIdOrThrow('s-1')).resolves.toEqual(slotRow);
    });

    it('throws NotFoundException when the slot does not exist', async () => {
      prisma.questSlot.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('s-1')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('soft-deletes the slot by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.questSlot.update.mockResolvedValue({ ...slotRow, deletedAt });

      await expect(service.delete('s-1')).resolves.toEqual({
        ...slotRow,
        deletedAt,
      });

      expect(prisma.questSlot.update).toHaveBeenCalledWith({
        where: { id: 's-1' },
        data: { deletedAt },
      });
    });
  });
});
