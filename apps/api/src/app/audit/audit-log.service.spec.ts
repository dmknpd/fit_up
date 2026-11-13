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
  };

  const expectedData = {
    adminId: 'admin-1',
    action: AuditAction.coin_adjustment,
    entityType: AuditEntity.user,
    entityId: 'user-1',
    before: { balance: 100 },
    after: { balance: 150 },
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    service = new AuditLogService(prisma);
  });

  it('records a coin adjustment as the balance delta on the user', async () => {
    prisma.adminAuditLog.create.mockResolvedValue({ id: 'audit-1' } as never);

    await expect(service.coinAdjustment(audit)).resolves.toEqual({
      id: 'audit-1',
    });

    expect(prisma.adminAuditLog.create).toHaveBeenCalledWith({
      data: expectedData,
    });
    expect(tx.adminAuditLog.create).not.toHaveBeenCalled();
  });

  it('writes through the transaction client when one is given', async () => {
    tx.adminAuditLog.create.mockResolvedValue({ id: 'audit-1' } as never);

    await service.coinAdjustment(audit, tx);

    expect(tx.adminAuditLog.create).toHaveBeenCalledWith({
      data: expectedData,
    });
    expect(prisma.adminAuditLog.create).not.toHaveBeenCalled();
  });
});
