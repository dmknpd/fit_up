import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { CoinTransactionType } from '../../prisma/generated/enums';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { CoinTransactionService } from '../coin-transaction/coin-transaction.service';
import { CoinAdjustmentService } from './coin-adjustment.service';

describe('CoinAdjustmentService', () => {
  let service: CoinAdjustmentService;

  const prisma = mockDeep<PrismaService>();
  const coinTransactionService = mockDeep<CoinTransactionService>();
  const auditLogService = mockDeep<AuditLogService>();
  const notificationQueue = mockDeep<NotificationQueueService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  const adminId = 'admin-1';

  const input = {
    userId: 'u-1',
    amount: 50,
    note: 'compensation for failed workout sync',
  };

  const adjustmentRow = {
    id: 'ct-1',
    ...input,
    type: CoinTransactionType.adjustment,
    paymentId: null,
    expeditionId: null,
    wheelSpinId: null,
    createdAt: new Date('2026-01-15T10:00:00Z'),
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(coinTransactionService);
    mockReset(auditLogService);
    mockReset(notificationQueue);
    mockReset(tx);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new CoinAdjustmentService(
      prisma,
      coinTransactionService,
      auditLogService,
      notificationQueue,
    );
  });

  it('applies the adjustment inside a transaction and notifies the user afterwards', async () => {
    coinTransactionService.createAdjustment.mockResolvedValue({
      transaction: adjustmentRow,
      balanceAfter: 150,
    });

    await expect(service.adjust(adminId, input)).resolves.toEqual(
      adjustmentRow,
    );

    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(coinTransactionService.createAdjustment).toHaveBeenCalledWith(
      input,
      tx,
    );
    expect(notificationQueue.coinAdjustment).toHaveBeenCalledWith({
      userId: 'u-1',
      amount: 50,
      note: 'compensation for failed workout sync',
    });
    expect(
      notificationQueue.coinAdjustment.mock.invocationCallOrder[0],
    ).toBeGreaterThan(prisma.$transaction.mock.invocationCallOrder[0]);
  });

  it('audits the new balance inside the same transaction', async () => {
    coinTransactionService.createAdjustment.mockResolvedValue({
      transaction: adjustmentRow,
      balanceAfter: 150,
    });

    await service.adjust(adminId, input);

    expect(auditLogService.logCoinAdjustment).toHaveBeenCalledWith(
      {
        adminId,
        userId: 'u-1',
        amount: 50,
        balanceAfter: 150,
        metadata: { coinTransactionId: 'ct-1' },
      },
      tx,
    );
  });

  it('does not notify when the transaction fails', async () => {
    coinTransactionService.createAdjustment.mockRejectedValue(
      new BadRequestException('Insufficient balance'),
    );

    await expect(service.adjust(adminId, input)).rejects.toBeInstanceOf(
      BadRequestException,
    );

    expect(notificationQueue.coinAdjustment).not.toHaveBeenCalled();
    expect(auditLogService.logCoinAdjustment).not.toHaveBeenCalled();
  });
});
