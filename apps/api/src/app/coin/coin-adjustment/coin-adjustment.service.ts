import { Injectable } from '@nestjs/common';
import { AuditLogService } from '../../audit/audit-log.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationQueueService } from '../../queue/notification/notification-queue.service';
import { CoinTransactionService } from '../coin-transaction/coin-transaction.service';
import type { CreateAdjustmentInput } from '../coin-transaction/coin-transaction.types';

@Injectable()
export class CoinAdjustmentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly coinTransactionService: CoinTransactionService,
    private readonly auditLogService: AuditLogService,
    private readonly notificationQueue: NotificationQueueService,
  ) {}

  async adjust(input: CreateAdjustmentInput, adminId: string) {
    const adjustment = await this.prisma.$transaction(async (tx) => {
      const { coinTransaction, balanceAfter } =
        await this.coinTransactionService.createAdjustment(input, tx);

      await this.auditLogService.logCoinAdjustment(
        {
          adminId,
          userId: input.userId,
          amount: input.amount,
          balanceAfter,
          coinTransactionId: coinTransaction.id,
        },
        tx,
      );

      return coinTransaction;
    });

    // Enqueued only after the commit: a rollback must not notify about coins that never arrived.
    await this.notificationQueue.coinAdjustment({
      userId: adjustment.userId,
      amount: adjustment.amount,
      note: input.note,
    });

    return adjustment;
  }
}
