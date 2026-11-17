import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity, QuestType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateQuestSlotInput } from './quest-slot.input';
import { QuestSlotService } from './quest-slot.service';

describe('QuestSlotService', () => {
  let service: QuestSlotService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const auditLogService = mockDeep<AuditLogService>();

  const adminId = 'admin-1';

  const slotRow = {
    id: 's-1',
    type: QuestType.daily,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(auditLogService);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new QuestSlotService(prisma, auditLogService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateQuestSlotInput = { type: QuestType.daily };

    it('creates a slot with the given input', async () => {
      tx.questSlot.create.mockResolvedValue(slotRow);

      await expect(service.create(input, adminId)).resolves.toEqual(slotRow);

      expect(tx.questSlot.create).toHaveBeenCalledWith({ data: input });
    });

    it('audits the created slot in the same transaction', async () => {
      tx.questSlot.create.mockResolvedValue(slotRow);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.quest_slot,
          entityId: slotRow.id,
          after: slotRow,
        },
        tx,
      );
    });

    it('propagates database errors without auditing', async () => {
      const dbError = new Error('database is down');
      tx.questSlot.create.mockRejectedValue(dbError);

      await expect(service.create(input, adminId)).rejects.toBe(dbError);

      expect(auditLogService.logCreate).not.toHaveBeenCalled();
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

  describe('findByIdOrThrow', () => {
    it('returns the slot with the given id', async () => {
      prisma.questSlot.findUnique.mockResolvedValue(slotRow);

      await expect(service.findByIdOrThrow('s-1')).resolves.toEqual(slotRow);

      expect(prisma.questSlot.findUnique).toHaveBeenCalledWith({
        where: { id: 's-1', deletedAt: null },
      });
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
      prisma.questSlot.findUnique.mockResolvedValue(slotRow);
      tx.questSlot.update.mockResolvedValue({ ...slotRow, deletedAt });

      await expect(service.delete('s-1', adminId)).resolves.toEqual({
        ...slotRow,
        deletedAt,
      });

      expect(tx.questSlot.update).toHaveBeenCalledWith({
        where: { id: 's-1', deletedAt: null },
        data: { deletedAt },
      });
    });

    it('audits the deleted slot in the same transaction', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');
      vi.useFakeTimers({ now: deletedAt });
      prisma.questSlot.findUnique.mockResolvedValue(slotRow);
      tx.questSlot.update.mockResolvedValue({ ...slotRow, deletedAt });

      await service.delete('s-1', adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.quest_slot,
          entityId: slotRow.id,
          before: slotRow,
        },
        tx,
      );
    });

    it('throws NotFoundException without updating or auditing a missing slot', async () => {
      prisma.questSlot.findUnique.mockResolvedValue(null);

      await expect(service.delete('s-1', adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(tx.questSlot.update).not.toHaveBeenCalled();
      expect(auditLogService.logDelete).not.toHaveBeenCalled();
    });
  });
});
