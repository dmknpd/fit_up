import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import type { Prisma } from '../prisma/generated/client';
import { AuditAction, AuditEntity } from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { AuditLogService } from './audit-log.service';
import type { CoinAdjustmentAudit } from './audit-log.types';

describe('AuditLogService', () => {
  let service: AuditLogService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const audit: CoinAdjustmentAudit = {
    adminId: 'admin-1',
    userId: 'user-1',
    amount: 50,
    balanceAfter: 150,
    coinTransactionId: 'ct-1',
  };

  const expectedData = {
    adminId: 'admin-1',
    action: AuditAction.coin_adjustment,
    entityType: AuditEntity.user,
    entityId: 'user-1',
    before: { balance: 100 },
    after: { balance: 150 },
    metadata: { coinTransactionId: 'ct-1' },
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    service = new AuditLogService(prisma);
  });

  it('records a coin adjustment as the balance delta on the user', async () => {
    prisma.adminAuditLog.create.mockResolvedValue({ id: 'audit-1' } as never);

    await expect(service.logCoinAdjustment(audit)).resolves.toEqual({
      id: 'audit-1',
    });

    expect(prisma.adminAuditLog.create).toHaveBeenCalledWith({
      data: expectedData,
    });
    expect(tx.adminAuditLog.create).not.toHaveBeenCalled();
  });

  it('writes through the transaction client when one is given', async () => {
    tx.adminAuditLog.create.mockResolvedValue({ id: 'audit-1' } as never);

    await service.logCoinAdjustment(audit, tx);

    expect(tx.adminAuditLog.create).toHaveBeenCalledWith({
      data: expectedData,
    });
    expect(prisma.adminAuditLog.create).not.toHaveBeenCalled();
  });

  describe('entity changes', () => {
    const base = {
      adminId: 'admin-1',
      entityType: AuditEntity.user,
      entityId: 'user-1',
    };

    beforeEach(() => {
      prisma.adminAuditLog.create.mockResolvedValue({ id: 'audit-1' } as never);
      tx.adminAuditLog.create.mockResolvedValue({ id: 'audit-1' } as never);
    });

    it('records a creation with the after snapshot only', async () => {
      await service.logCreate({
        ...base,
        after: { username: 'new' },
        metadata: { source: 'admin-tool' },
      });

      expect(prisma.adminAuditLog.create).toHaveBeenCalledWith({
        data: {
          ...base,
          action: AuditAction.create,
          after: { username: 'new' },
          metadata: { source: 'admin-tool' },
        },
      });
    });

    it('records an update with both snapshots', async () => {
      await service.logUpdate({
        ...base,
        before: { username: 'old' },
        after: { username: 'new' },
      });

      expect(prisma.adminAuditLog.create).toHaveBeenCalledWith({
        data: {
          ...base,
          action: AuditAction.update,
          before: { username: 'old' },
          after: { username: 'new' },
        },
      });
    });

    it('records a deletion with the before snapshot only', async () => {
      await service.logDelete({ ...base, before: { username: 'old' } });

      expect(prisma.adminAuditLog.create).toHaveBeenCalledWith({
        data: {
          ...base,
          action: AuditAction.delete,
          before: { username: 'old' },
        },
      });
    });

    it('writes through the transaction client when one is given', async () => {
      await service.logDelete({ ...base, before: { username: 'old' } }, tx);

      expect(tx.adminAuditLog.create).toHaveBeenCalledWith({
        data: {
          ...base,
          action: AuditAction.delete,
          before: { username: 'old' },
        },
      });
      expect(prisma.adminAuditLog.create).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    const logRow = {
      id: 'audit-1',
      ...expectedData,
      createdAt: new Date('2026-01-15T10:00:00Z'),
    };

    it('returns the requested page ordered by createdAt desc', async () => {
      prisma.adminAuditLog.findMany.mockResolvedValue([logRow]);
      prisma.adminAuditLog.count.mockResolvedValue(42);

      await expect(
        service.findPaginated({ page: 2, limit: 20 }),
      ).resolves.toEqual({
        items: [logRow],
        pagination: {
          page: 2,
          limit: 20,
          totalCount: 42,
          totalPages: 3,
        },
      });

      expect(prisma.adminAuditLog.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 20,
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { id: true, username: true } } },
      });
      expect(prisma.adminAuditLog.count).toHaveBeenCalledWith({ where: {} });
    });

    it('filters by action and admin', async () => {
      prisma.adminAuditLog.findMany.mockResolvedValue([]);
      prisma.adminAuditLog.count.mockResolvedValue(0);

      await service.findPaginated({
        page: 1,
        limit: 20,
        action: AuditAction.coin_adjustment,
        adminId: 'admin-1',
      });

      const where = {
        action: AuditAction.coin_adjustment,
        adminId: 'admin-1',
      };

      expect(prisma.adminAuditLog.findMany).toHaveBeenCalledWith({
        where,
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { id: true, username: true } } },
      });
      expect(prisma.adminAuditLog.count).toHaveBeenCalledWith({ where });
    });
  });
});
